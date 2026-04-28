import { and, asc, eq, inArray, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { sessionGuests, sessionParticipants, sessions, venues } from '@/db/schema';

export type SessionSummary = {
  id: string;
  title: string;
  timezone: string;
  startAt: Date;
  endAt: Date;
  sessionDate: Date;
  maxPlayers: number;
  courtsBooked: number;
  costPerPlayer: number;
  waitlistMode: 'auto_confirm' | 'offer_then_confirm';
  sessionStatus: 'draft' | 'upcoming' | 'active' | 'completed' | 'cancelled';
  notes: string | null;
  venueName: string | null;
  venueAddress: string | null;
  confirmedCount: number;
  waitlistCount: number;
  pendingPromotionCount: number;
  confirmedNames: string[];
};

export function getSessionSummaries(): SessionSummary[] {
  const sessionRows = db
    .select({
      id: sessions.id,
      title: sessions.title,
      timezone: sessions.timezone,
      startAt: sessions.startAt,
      endAt: sessions.endAt,
      sessionDate: sessions.sessionDate,
      maxPlayers: sessions.maxPlayers,
      courtsBooked: sessions.courtsBooked,
      costPerPlayer: sessions.costPerPlayer,
      waitlistMode: sessions.waitlistMode,
      sessionStatus: sessions.sessionStatus,
      notes: sessions.notes,
      venueName: venues.name,
      venueAddress: venues.address,
    })
    .from(sessions)
    .leftJoin(venues, eq(venues.id, sessions.venueId))
    .orderBy(asc(sessions.startAt))
    .all();

  return sessionRows.map((session) => {
    const participantRows = db
      .select({
        fullName: sql<string>`users.full_name`,
        responseStatus: sessionParticipants.responseStatus,
      })
      .from(sessionParticipants)
      .leftJoin(sql`users`, sql`users.id = ${sessionParticipants.userId}`)
      .where(
        and(
          eq(sessionParticipants.sessionId, session.id),
          inArray(sessionParticipants.responseStatus, ['confirmed', 'waitlisted', 'promoted_pending'])
        )
      )
      .all();

    const confirmedNames = participantRows.filter((row) => row.responseStatus === 'confirmed').map((row) => row.fullName);
    const participantConfirmedCount = participantRows.filter(
      (row) => row.responseStatus === 'confirmed' || row.responseStatus === 'promoted_pending'
    ).length;
    const waitlistCount = participantRows.filter((row) => row.responseStatus === 'waitlisted').length;
    const pendingPromotionCount = participantRows.filter((row) => row.responseStatus === 'promoted_pending').length;

    const guestCountResult = db
      .select({ count: sql<number>`count(*)` })
      .from(sessionGuests)
      .where(eq(sessionGuests.sessionId, session.id))
      .get();
    const guestCount = Number(guestCountResult?.count ?? 0);

    return {
      ...session,
      confirmedCount: participantConfirmedCount + guestCount,
      waitlistCount,
      pendingPromotionCount,
      confirmedNames,
    };
  });
}
