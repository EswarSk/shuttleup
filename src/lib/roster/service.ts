import { and, asc, eq, inArray, isNull, lt, ne, or, sql } from 'drizzle-orm';
import type { BetterSQLite3Database } from 'drizzle-orm/better-sqlite3';

import { db as appDb } from '@/db/client';
import * as schema from '@/db/schema';
import { sessionGuests, sessionParticipantEvents, sessionParticipants, sessions } from '@/db/schema';
import { createId } from '@/lib/id';

import type { ParticipantEventType, ParticipantStatus } from './types';

const ACTIVE_CONFIRMED_STATUS: ParticipantStatus = 'confirmed';
const WAITLISTED_STATUS: ParticipantStatus = 'waitlisted';
const PROMOTED_PENDING_STATUS: ParticipantStatus = 'promoted_pending';

const OFFER_WINDOW_SECONDS = 1800; // 30 minutes

type RosterDb = BetterSQLite3Database<typeof schema>;

function now(): Date {
  return new Date();
}

function getDatabase(database?: RosterDb): RosterDb {
  return database ?? appDb;
}

async function getSession(sessionId: string, database?: RosterDb) {
  const db = getDatabase(database);
  const session = await db.query.sessions.findFirst({
    where: eq(sessions.id, sessionId),
  });

  if (!session) {
    throw new Error(`Session not found: ${sessionId}`);
  }

  return session;
}

async function countConfirmedParticipants(sessionId: string, database?: RosterDb): Promise<number> {
  const db = getDatabase(database);
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(sessionParticipants)
    .where(
      and(
        eq(sessionParticipants.sessionId, sessionId),
        inArray(sessionParticipants.responseStatus, [ACTIVE_CONFIRMED_STATUS, PROMOTED_PENDING_STATUS])
      )
    );

  return Number(result[0]?.count ?? 0);
}

async function countGuests(sessionId: string, database?: RosterDb): Promise<number> {
  const db = getDatabase(database);
  const result = await db
    .select({ count: sql<number>`count(*)` })
    .from(sessionGuests)
    .where(eq(sessionGuests.sessionId, sessionId));
  return Number(result[0]?.count ?? 0);
}

async function findParticipant(sessionId: string, userId: string, database?: RosterDb) {
  const db = getDatabase(database);
  return db.query.sessionParticipants.findFirst({
    where: and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.userId, userId)),
  });
}

async function getNextWaitlistPosition(sessionId: string, database?: RosterDb): Promise<number> {
  const db = getDatabase(database);
  const result = await db
    .select({ max: sql<number>`coalesce(max(${sessionParticipants.waitlistPosition}), 0)` })
    .from(sessionParticipants)
    .where(eq(sessionParticipants.sessionId, sessionId));

  return Number(result[0]?.max ?? 0) + 1;
}

async function createParticipantEvent(
  params: {
    participantId: string;
    sessionId: string;
    actorUserId?: string | null;
    eventType: ParticipantEventType;
    metadata?: Record<string, unknown>;
  },
  database?: RosterDb
) {
  const db = getDatabase(database);
  await db.insert(sessionParticipantEvents).values({
    id: createId(),
    sessionParticipantId: params.participantId,
    sessionId: params.sessionId,
    actorUserId: params.actorUserId ?? null,
    eventType: params.eventType,
    metadataJson: params.metadata ? JSON.stringify(params.metadata) : null,
  });
}

async function promoteNextWaitlistedParticipant(sessionId: string, actorUserId?: string | null, database?: RosterDb) {
  const db = getDatabase(database);
  const session = await getSession(sessionId, db);

  if (!session.autoPromoteEnabled) {
    return null;
  }

  const nextParticipant = await db.query.sessionParticipants.findFirst({
    where: and(
      eq(sessionParticipants.sessionId, sessionId),
      eq(sessionParticipants.responseStatus, WAITLISTED_STATUS),
      or(isNull(sessionParticipants.promotionRank), sql`${sessionParticipants.promotionRank} >= 0`)
    ),
    orderBy: [asc(sessionParticipants.promotionRank), asc(sessionParticipants.waitlistPosition), asc(sessionParticipants.waitlistedAt)],
  });

  if (!nextParticipant) {
    return null;
  }

  const promotedAt = now();
  const nextStatus = session.waitlistMode === 'offer_then_confirm' ? PROMOTED_PENDING_STATUS : ACTIVE_CONFIRMED_STATUS;
  const isOffer = nextStatus === PROMOTED_PENDING_STATUS;
  const offerToken = isOffer ? createId() : null;
  const offerExpiresAt = isOffer ? Math.floor(promotedAt.getTime() / 1000) + OFFER_WINDOW_SECONDS : null;

  await db
    .update(sessionParticipants)
    .set({
      responseStatus: nextStatus,
      waitlistPosition: null,
      promotionExpiresAt:
        session.waitlistMode === 'offer_then_confirm' && session.promotionWindowMinutes
          ? new Date(promotedAt.getTime() + session.promotionWindowMinutes * 60 * 1000)
          : null,
      offerToken,
      offerExpiresAt,
      confirmedAt: session.waitlistMode === 'auto_confirm' ? promotedAt : null,
      respondedAt: promotedAt,
      source: 'system',
      updatedAt: promotedAt,
    })
    .where(eq(sessionParticipants.id, nextParticipant.id));

  await createParticipantEvent(
    {
      participantId: nextParticipant.id,
      sessionId,
      actorUserId,
      eventType: 'promoted',
      metadata: {
        mode: session.waitlistMode,
      },
    },
    db
  );

  if (nextStatus === ACTIVE_CONFIRMED_STATUS) {
    await createParticipantEvent(
      {
        participantId: nextParticipant.id,
        sessionId,
        actorUserId,
        eventType: 'confirmed',
        metadata: {
          source: 'auto_promotion',
        },
      },
      db
    );
  }

  return {
    participantId: nextParticipant.id,
    userId: nextParticipant.userId,
    status: nextStatus,
  };
}

export async function joinSession(
  params: { sessionId: string; userId: string; actorUserId?: string | null },
  database?: RosterDb
) {
  const db = getDatabase(database);
  const timestamp = now();
  const session = await getSession(params.sessionId, db);
  const existingParticipant = await findParticipant(params.sessionId, params.userId, db);
  const confirmedCount = await countConfirmedParticipants(params.sessionId, db);
  const guestCount = await countGuests(params.sessionId, db);
  const hasCapacity = (confirmedCount + guestCount) < session.maxPlayers;

  const nextStatus = hasCapacity ? ACTIVE_CONFIRMED_STATUS : WAITLISTED_STATUS;
  const waitlistPosition = hasCapacity ? null : await getNextWaitlistPosition(params.sessionId, db);
  const eventType: ParticipantEventType = existingParticipant ? 'rejoined' : hasCapacity ? 'confirmed' : 'joined_waitlist';

  if (existingParticipant) {
    await db
      .update(sessionParticipants)
      .set({
        responseStatus: nextStatus,
        waitlistPosition,
        waitlistedAt: waitlistPosition ? timestamp : null,
        promotionExpiresAt: null,
        respondedAt: timestamp,
        confirmedAt: hasCapacity ? timestamp : null,
        cancelledAt: null,
        cancellationType: null,
        lateCancelFlag: false,
        source: params.actorUserId && params.actorUserId !== params.userId ? 'organizer' : 'self_service',
        updatedAt: timestamp,
      })
      .where(eq(sessionParticipants.id, existingParticipant.id));

    await createParticipantEvent(
      {
        participantId: existingParticipant.id,
        sessionId: params.sessionId,
        actorUserId: params.actorUserId ?? params.userId,
        eventType,
        metadata: { status: nextStatus },
      },
      db
    );

    if (nextStatus === ACTIVE_CONFIRMED_STATUS && eventType !== 'confirmed') {
      await createParticipantEvent(
        {
          participantId: existingParticipant.id,
          sessionId: params.sessionId,
          actorUserId: params.actorUserId ?? params.userId,
          eventType: 'confirmed',
          metadata: { source: 'join_session' },
        },
        db
      );
    }

    return { participantId: existingParticipant.id, status: nextStatus, waitlistPosition };
  }

  const participantId = createId();

  await db.insert(sessionParticipants).values({
    id: participantId,
    sessionId: params.sessionId,
    userId: params.userId,
    responseStatus: nextStatus,
    waitlistPosition,
    waitlistedAt: waitlistPosition ? timestamp : null,
    respondedAt: timestamp,
    confirmedAt: hasCapacity ? timestamp : null,
    source: params.actorUserId && params.actorUserId !== params.userId ? 'organizer' : 'self_service',
  });

  await createParticipantEvent(
    {
      participantId,
      sessionId: params.sessionId,
      actorUserId: params.actorUserId ?? params.userId,
      eventType,
      metadata: { status: nextStatus },
    },
    db
  );

  return { participantId, status: nextStatus, waitlistPosition };
}

export async function cancelParticipation(
  params: {
    sessionId: string;
    userId: string;
    actorUserId?: string | null;
    isLateCancel?: boolean;
  },
  database?: RosterDb
) {
  const db = getDatabase(database);
  const timestamp = now();
  const participant = await findParticipant(params.sessionId, params.userId, db);

  if (!participant) {
    throw new Error(`Participant not found for user ${params.userId} in session ${params.sessionId}`);
  }

  await db
    .update(sessionParticipants)
    .set({
      responseStatus: 'cancelled',
      cancelledAt: timestamp,
      cancellationType: params.isLateCancel ? 'late' : 'early',
      lateCancelFlag: params.isLateCancel ?? false,
      promotionExpiresAt: null,
      updatedAt: timestamp,
    })
    .where(eq(sessionParticipants.id, participant.id));

  await createParticipantEvent(
    {
      participantId: participant.id,
      sessionId: params.sessionId,
      actorUserId: params.actorUserId ?? params.userId,
      eventType: 'cancelled',
      metadata: {
        previousStatus: participant.responseStatus,
        cancellationType: params.isLateCancel ? 'late' : 'early',
      },
    },
    db
  );

  // Remove any guests this user brought — they can't attend if their host cancelled
  await db
    .delete(sessionGuests)
    .where(and(eq(sessionGuests.sessionId, params.sessionId), eq(sessionGuests.hostUserId, params.userId)));

  if (participant.responseStatus === ACTIVE_CONFIRMED_STATUS || participant.responseStatus === PROMOTED_PENDING_STATUS) {
    return promoteNextWaitlistedParticipant(params.sessionId, params.actorUserId ?? params.userId, db);
  }

  return null;
}

export async function acceptPromotion(
  params: { sessionId: string; userId: string; actorUserId?: string | null },
  database?: RosterDb
) {
  const db = getDatabase(database);
  const timestamp = now();
  const participant = await findParticipant(params.sessionId, params.userId, db);

  if (!participant || participant.responseStatus !== PROMOTED_PENDING_STATUS) {
    throw new Error('No pending promotion to accept');
  }

  await db
    .update(sessionParticipants)
    .set({
      responseStatus: ACTIVE_CONFIRMED_STATUS,
      confirmedAt: timestamp,
      respondedAt: timestamp,
      promotionExpiresAt: null,
      updatedAt: timestamp,
    })
    .where(eq(sessionParticipants.id, participant.id));

  await createParticipantEvent(
    {
      participantId: participant.id,
      sessionId: params.sessionId,
      actorUserId: params.actorUserId ?? params.userId,
      eventType: 'promotion_accepted',
    },
    db
  );

  await createParticipantEvent(
    {
      participantId: participant.id,
      sessionId: params.sessionId,
      actorUserId: params.actorUserId ?? params.userId,
      eventType: 'confirmed',
      metadata: { source: 'promotion_acceptance' },
    },
    db
  );
}

export async function expirePromotion(participantId: string, actorUserId?: string | null, database?: RosterDb) {
  const db = getDatabase(database);
  const participant = await db.query.sessionParticipants.findFirst({
    where: eq(sessionParticipants.id, participantId),
  });

  if (!participant || participant.responseStatus !== PROMOTED_PENDING_STATUS) {
    return null;
  }

  const timestamp = now();
  const newWaitlistPosition = await getNextWaitlistPosition(participant.sessionId, db);

  await db
    .update(sessionParticipants)
    .set({
      responseStatus: WAITLISTED_STATUS,
      waitlistPosition: newWaitlistPosition,
      waitlistedAt: timestamp,
      promotionExpiresAt: null,
      offerToken: null,
      offerExpiresAt: null,
      updatedAt: timestamp,
    })
    .where(eq(sessionParticipants.id, participant.id));

  await createParticipantEvent(
    {
      participantId: participant.id,
      sessionId: participant.sessionId,
      actorUserId,
      eventType: 'promotion_expired',
    },
    db
  );

  return promoteNextWaitlistedParticipant(participant.sessionId, actorUserId, db);
}

export async function fillOpenSlotsFromWaitlist(sessionId: string, actorUserId?: string | null, database?: RosterDb) {
  const db = getDatabase(database);
  let promoted = 0;

  while (true) {
    const session = await getSession(sessionId, db);
    const confirmedCount = await countConfirmedParticipants(sessionId, db);
    const guestCount = await countGuests(sessionId, db);

    if (confirmedCount + guestCount >= session.maxPlayers) break;

    const result = await promoteNextWaitlistedParticipant(sessionId, actorUserId, db);
    if (!result) break;
    promoted++;
  }

  return { promoted };
}

export async function expireStaleOffers(database?: RosterDb) {
  const db = getDatabase(database);
  const nowEpoch = Math.floor(Date.now() / 1000);

  const staleOffers = await db.query.sessionParticipants.findMany({
    where: and(
      eq(sessionParticipants.responseStatus, PROMOTED_PENDING_STATUS),
      lt(sessionParticipants.offerExpiresAt, nowEpoch)
    ),
  });

  for (const participant of staleOffers) {
    await expirePromotion(participant.id, null, db);
  }

  return { expired: staleOffers.length };
}

export async function listSessionRoster(sessionId: string, database?: RosterDb) {
  const db = getDatabase(database);
  return db.query.sessionParticipants.findMany({
    where: and(eq(sessionParticipants.sessionId, sessionId), ne(sessionParticipants.responseStatus, 'declined')),
    orderBy: [
      sql`case
        when ${sessionParticipants.responseStatus} = 'confirmed' then 0
        when ${sessionParticipants.responseStatus} = 'promoted_pending' then 1
        when ${sessionParticipants.responseStatus} = 'waitlisted' then 2
        when ${sessionParticipants.responseStatus} = 'cancelled' then 3
        else 4
      end`,
      asc(sessionParticipants.waitlistPosition),
      asc(sessionParticipants.createdAt),
    ],
  });
}
