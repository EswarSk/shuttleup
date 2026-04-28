import { and, eq, inArray, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db/client';
import { sessionGuests, sessionParticipants, sessions } from '@/db/schema';
import { getCurrentUserId } from '@/lib/auth/session';
import { createId } from '@/lib/id';

type RouteContext = { params: Promise<{ sessionId: string }> };

export async function POST(request: Request, context: RouteContext) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400 });
  }

  if (typeof body !== 'object' || body === null) {
    return NextResponse.json({ error: 'Invalid request body' }, { status: 400 });
  }

  const { guest_name, guest_venue_account_name } = body as Record<string, unknown>;

  if (typeof guest_name !== 'string' || !guest_name.trim()) {
    return NextResponse.json({ error: 'guest_name is required' }, { status: 400 });
  }

  if (typeof guest_venue_account_name !== 'string' || !guest_venue_account_name.trim()) {
    return NextResponse.json({ error: 'guest_venue_account_name is required' }, { status: 400 });
  }

  const session = db
    .select({
      id: sessions.id,
      maxPlayers: sessions.maxPlayers,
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

  const hostParticipant = db
    .select({ id: sessionParticipants.id, responseStatus: sessionParticipants.responseStatus })
    .from(sessionParticipants)
    .where(and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.userId, userId)))
    .get();

  if (!hostParticipant || hostParticipant.responseStatus !== 'confirmed') {
    return NextResponse.json({ error: 'Host must be a confirmed participant to add a guest' }, { status: 403 });
  }

  // Guests cannot jump ahead of waitlisted players
  const waitlistedCount = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionParticipants)
    .where(and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.responseStatus, 'waitlisted')))
    .get();

  if (Number(waitlistedCount?.count ?? 0) > 0) {
    return NextResponse.json({ error: 'Cannot add a guest while players are on the waitlist' }, { status: 409 });
  }

  // Count confirmed + promoted_pending + existing guests against capacity
  const activeParticipantCount = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionParticipants)
    .where(and(eq(sessionParticipants.sessionId, sessionId), inArray(sessionParticipants.responseStatus, ['confirmed', 'promoted_pending'])))
    .get();

  const guestCount = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionGuests)
    .where(eq(sessionGuests.sessionId, sessionId))
    .get();

  const totalOccupied = Number(activeParticipantCount?.count ?? 0) + Number(guestCount?.count ?? 0);
  if (totalOccupied >= session.maxPlayers) {
    return NextResponse.json({ error: 'Session is at capacity' }, { status: 409 });
  }

  const rows = await db
    .insert(sessionGuests)
    .values({
      id: createId(),
      sessionId,
      hostUserId: userId,
      guestName: guest_name.trim(),
      guestVenueAccountName: guest_venue_account_name.trim(),
      paymentStatus: 'pending',
    })
    .returning();

  const guest = rows[0];
  if (!guest) {
    return NextResponse.json({ error: 'Failed to create guest record' }, { status: 500 });
  }

  return NextResponse.json({
    guest: {
      id: guest.id,
      guestName: guest.guestName,
      guestVenueAccountName: guest.guestVenueAccountName,
      paymentStatus: guest.paymentStatus,
    },
    payment: {
      amountCents: session.paymentAmountCents,
      recipientName: session.paymentRecipientName,
      recipientZelle: session.paymentRecipientZelle,
    },
  });
}

export async function GET(_: Request, context: RouteContext) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  const guests = db
    .select()
    .from(sessionGuests)
    .where(and(eq(sessionGuests.sessionId, sessionId), eq(sessionGuests.hostUserId, userId)))
    .all();

  return NextResponse.json({ guests });
}
