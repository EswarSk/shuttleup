import { and, eq, ne } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db/client';
import { sessionGuests, sessionParticipants, sessions, users } from '@/db/schema';
import { getCurrentUserId } from '@/lib/auth/session';

type RouteContext = { params: Promise<{ sessionId: string }> };

export async function GET(_: Request, context: RouteContext) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  const session = db
    .select({
      id: sessions.id,
      title: sessions.title,
      maxPlayers: sessions.maxPlayers,
      createdByUserId: sessions.createdByUserId,
      paymentAmountCents: sessions.paymentAmountCents,
      paymentRecipientName: sessions.paymentRecipientName,
      paymentRecipientZelle: sessions.paymentRecipientZelle,
    })
    .from(sessions)
    .where(eq(sessions.id, sessionId))
    .get();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  if (session.createdByUserId !== userId) {
    return NextResponse.json({ error: 'Forbidden: only the session organizer can view admin details' }, { status: 403 });
  }

  const participants = db
    .select({
      id: sessionParticipants.id,
      userId: sessionParticipants.userId,
      fullName: users.fullName,
      venueAccountName: users.venueAccountName,
      responseStatus: sessionParticipants.responseStatus,
      paymentStatus: sessionParticipants.paymentStatus,
    })
    .from(sessionParticipants)
    .innerJoin(users, eq(users.id, sessionParticipants.userId))
    .where(and(eq(sessionParticipants.sessionId, sessionId), ne(sessionParticipants.responseStatus, 'declined')))
    .all();

  const guests = db
    .select()
    .from(sessionGuests)
    .where(eq(sessionGuests.sessionId, sessionId))
    .all();

  const confirmed = participants.filter((p) => p.responseStatus === 'confirmed' || p.responseStatus === 'promoted_pending');
  const waitlisted = participants.filter((p) => p.responseStatus === 'waitlisted');

  const allActive = [...confirmed, ...guests.map((g) => ({ paymentStatus: g.paymentStatus }))];
  const paymentBreakdown = {
    pending: allActive.filter((p) => p.paymentStatus === 'pending').length,
    sent: allActive.filter((p) => p.paymentStatus === 'sent').length,
    confirmed: allActive.filter((p) => p.paymentStatus === 'confirmed').length,
  };

  return NextResponse.json({
    session_id: session.id,
    title: session.title,
    max_players: session.maxPlayers,
    total_confirmed: confirmed.length + guests.length,
    total_waitlisted: waitlisted.length,
    payment_breakdown: paymentBreakdown,
    payment: {
      amount_cents: session.paymentAmountCents,
      recipient_name: session.paymentRecipientName,
      recipient_zelle: session.paymentRecipientZelle,
    },
    participants: participants.map((p) => ({
      id: p.id,
      user_id: p.userId,
      name: p.fullName,
      venue_account_name: p.venueAccountName,
      status: p.responseStatus,
      payment_status: p.paymentStatus,
      is_guest: false,
    })),
    guests: guests.map((g) => ({
      id: g.id,
      host_user_id: g.hostUserId,
      name: g.guestName,
      venue_account_name: g.guestVenueAccountName,
      payment_status: g.paymentStatus,
      is_guest: true,
    })),
  });
}
