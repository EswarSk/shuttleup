import { and, eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db/client';
import { sessionGuests, sessionParticipants, sessions, venues } from '@/db/schema';

type RouteContext = { params: Promise<{ sessionId: string }> };

export async function GET(_: Request, context: RouteContext) {
  const { sessionId } = await context.params;

  const session = db
    .select({
      id: sessions.id,
      title: sessions.title,
      startAt: sessions.startAt,
      endAt: sessions.endAt,
      sessionDate: sessions.sessionDate,
      timezone: sessions.timezone,
      maxPlayers: sessions.maxPlayers,
      sessionStatus: sessions.sessionStatus,
      venueName: venues.name,
    })
    .from(sessions)
    .leftJoin(venues, eq(venues.id, sessions.venueId))
    .where(eq(sessions.id, sessionId))
    .get();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  const confirmedCount = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionParticipants)
    .where(
      and(
        eq(sessionParticipants.sessionId, sessionId),
        eq(sessionParticipants.responseStatus, 'confirmed')
      )
    )
    .get();

  const waitlistCount = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionParticipants)
    .where(
      and(
        eq(sessionParticipants.sessionId, sessionId),
        eq(sessionParticipants.responseStatus, 'waitlisted')
      )
    )
    .get();

  const guestCountResult = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionGuests)
    .where(eq(sessionGuests.sessionId, sessionId))
    .get();

  const confirmed = Number(confirmedCount?.count ?? 0);
  const guests = Number(guestCountResult?.count ?? 0);
  const waitlisted = Number(waitlistCount?.count ?? 0);
  const spotsRemaining = Math.max(0, session.maxPlayers - confirmed - guests);

  let status: 'open' | 'full' | 'waitlist_open';
  if (spotsRemaining > 0) {
    status = 'open';
  } else if (waitlisted > 0) {
    status = 'waitlist_open';
  } else {
    status = 'full';
  }

  return NextResponse.json({
    id: session.id,
    title: session.title,
    startAt: session.startAt,
    endAt: session.endAt,
    sessionDate: session.sessionDate,
    timezone: session.timezone,
    venueName: session.venueName,
    spotsRemaining,
    waitlistDepth: waitlisted,
    status,
    sessionStatus: session.sessionStatus,
  });
}
