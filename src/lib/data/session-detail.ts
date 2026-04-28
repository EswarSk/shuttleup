import { and, asc, eq, inArray, sql } from 'drizzle-orm';

import { db } from '@/db/client';
import { sessionGuests, sessionParticipants, sessions, users, venues } from '@/db/schema';

export type SessionParticipantView = {
  id: string;
  userId: string;
  fullName: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  responseStatus:
    | 'invited'
    | 'confirmed'
    | 'waitlisted'
    | 'declined'
    | 'cancelled'
    | 'no_show'
    | 'promoted_pending';
  waitlistPosition: number | null;
  offerExpiresAt: number | null;
  confirmedAt: Date | null;
  waitlistedAt: Date | null;
  cancelledAt: Date | null;
  lateCancelFlag: boolean;
};

export type SessionDetail = {
  id: string;
  title: string;
  timezone: string;
  startAt: Date;
  endAt: Date;
  sessionDate: Date;
  maxPlayers: number;
  courtsBooked: number;
  costPerPlayer: number;
  paymentAmountCents: number | null;
  paymentRecipientName: string | null;
  paymentRecipientZelle: string | null;
  waitlistMode: 'auto_confirm' | 'offer_then_confirm';
  sessionType: 'doubles' | 'singles' | 'mixed';
  sessionStatus: 'draft' | 'upcoming' | 'active' | 'completed' | 'cancelled';
  notes: string | null;
  venueId: string | null;
  venueName: string | null;
  venueAddress: string | null;
  createdByUserId: string | null;
  guestCount: number;
  confirmed: SessionParticipantView[];
  waitlisted: SessionParticipantView[];
  promotionPending: SessionParticipantView[];
  history: SessionParticipantView[];
};

function mapParticipant(row: {
  id: string;
  userId: string;
  fullName: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  responseStatus: SessionParticipantView['responseStatus'];
  waitlistPosition: number | null;
  offerExpiresAt: number | null;
  confirmedAt: Date | null;
  waitlistedAt: Date | null;
  cancelledAt: Date | null;
  lateCancelFlag: boolean;
}): SessionParticipantView {
  return row;
}

export function getSessionDetail(sessionId: string): SessionDetail | null {
  const session = db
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
      paymentAmountCents: sessions.paymentAmountCents,
      paymentRecipientName: sessions.paymentRecipientName,
      paymentRecipientZelle: sessions.paymentRecipientZelle,
      waitlistMode: sessions.waitlistMode,
      sessionType: sessions.sessionType,
      sessionStatus: sessions.sessionStatus,
      notes: sessions.notes,
      venueId: sessions.venueId,
      venueName: venues.name,
      venueAddress: venues.address,
      createdByUserId: sessions.createdByUserId,
    })
    .from(sessions)
    .leftJoin(venues, eq(venues.id, sessions.venueId))
    .where(eq(sessions.id, sessionId))
    .get();

  if (!session) {
    return null;
  }

  const participants = db
    .select({
      id: sessionParticipants.id,
      userId: sessionParticipants.userId,
      fullName: users.fullName,
      skillLevel: users.skillLevel,
      responseStatus: sessionParticipants.responseStatus,
      waitlistPosition: sessionParticipants.waitlistPosition,
      offerExpiresAt: sessionParticipants.offerExpiresAt,
      confirmedAt: sessionParticipants.confirmedAt,
      waitlistedAt: sessionParticipants.waitlistedAt,
      cancelledAt: sessionParticipants.cancelledAt,
      lateCancelFlag: sessionParticipants.lateCancelFlag,
    })
    .from(sessionParticipants)
    .innerJoin(users, eq(users.id, sessionParticipants.userId))
    .where(
      and(
        eq(sessionParticipants.sessionId, sessionId),
        inArray(sessionParticipants.responseStatus, ['confirmed', 'waitlisted', 'promoted_pending', 'cancelled', 'no_show'])
      )
    )
    .orderBy(asc(sessionParticipants.waitlistPosition), asc(users.fullName))
    .all()
    .map(mapParticipant);

  const guestCountResult = db
    .select({ count: sql<number>`count(*)` })
    .from(sessionGuests)
    .where(eq(sessionGuests.sessionId, sessionId))
    .get();

  return {
    ...session,
    guestCount: Number(guestCountResult?.count ?? 0),
    confirmed: participants.filter((participant) => participant.responseStatus === 'confirmed'),
    waitlisted: participants.filter((participant) => participant.responseStatus === 'waitlisted'),
    promotionPending: participants.filter((participant) => participant.responseStatus === 'promoted_pending'),
    history: participants.filter((participant) => participant.responseStatus === 'cancelled' || participant.responseStatus === 'no_show'),
  };
}
