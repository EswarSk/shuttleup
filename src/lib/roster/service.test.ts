import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, test } from 'vitest';

import { groups, sessionParticipantEvents, sessionParticipants, sessions, users } from '@/db/schema';

import { acceptPromotion, cancelParticipation, joinSession, listSessionRoster } from './service';
import { buildGroup, buildSession, buildUser, createTestDb } from './test-helpers';

let testDb: ReturnType<typeof createTestDb>;

async function seedSession(options?: {
  maxPlayers?: number;
  waitlistMode?: 'auto_confirm' | 'offer_then_confirm';
  promotionWindowMinutes?: number | null;
}) {
  const owner = buildUser({ fullName: 'Organizer' });
  const group = buildGroup({ createdByUserId: owner.id });
  const session = buildSession({
    groupId: group.id,
    createdByUserId: owner.id,
    maxPlayers: options?.maxPlayers ?? 2,
    waitlistMode: options?.waitlistMode ?? 'auto_confirm',
    promotionWindowMinutes: options?.promotionWindowMinutes ?? null,
  });

  await testDb.insert(users).values(owner);
  await testDb.insert(groups).values(group);
  await testDb.insert(sessions).values(session);

  return { owner, group, session };
}

describe('roster service', () => {
  beforeEach(() => {
    testDb = createTestDb();
  });

  test('adds confirmed participants until capacity then waitlists the next player', async () => {
    const { session } = await seedSession({ maxPlayers: 2 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });

    await testDb.insert(users).values([userA, userB, userC]);

    const a = await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    const b = await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    const c = await joinSession({ sessionId: session.id, userId: userC.id }, testDb);

    expect(a.status).toBe('confirmed');
    expect(b.status).toBe('confirmed');
    expect(c.status).toBe('waitlisted');
    expect(c.waitlistPosition).toBe(1);
  });

  test('auto-promotes the next waitlisted player when a confirmed player cancels', async () => {
    const { session } = await seedSession({ maxPlayers: 2, waitlistMode: 'auto_confirm' });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });

    await testDb.insert(users).values([userA, userB, userC]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userC.id }, testDb);

    const promoted = await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);

    expect(promoted?.userId).toBe(userC.id);
    expect(promoted?.status).toBe('confirmed');

    const promotedParticipant = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userC.id),
    });

    expect(promotedParticipant?.responseStatus).toBe('confirmed');
    expect(promotedParticipant?.waitlistPosition).toBeNull();
  });

  test('offer-then-confirm mode promotes into pending state until accepted', async () => {
    const { session } = await seedSession({
      maxPlayers: 2,
      waitlistMode: 'offer_then_confirm',
      promotionWindowMinutes: 15,
    });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });

    await testDb.insert(users).values([userA, userB, userC]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userC.id }, testDb);

    const promoted = await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);

    expect(promoted?.status).toBe('promoted_pending');

    await acceptPromotion({ sessionId: session.id, userId: userC.id }, testDb);

    const participant = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userC.id),
    });

    expect(participant?.responseStatus).toBe('confirmed');
    expect(participant?.promotionExpiresAt).toBeNull();
  });

  test('records participant events for waitlist and promotion flow', async () => {
    const { session } = await seedSession({ maxPlayers: 1, waitlistMode: 'auto_confirm' });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });

    await testDb.insert(users).values([userA, userB]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);

    const participantB = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userB.id),
    });

    const events = await testDb.query.sessionParticipantEvents.findMany({
      where: eq(sessionParticipantEvents.sessionParticipantId, participantB!.id),
    });

    expect(events.map((event) => event.eventType)).toEqual(['joined_waitlist', 'promoted', 'confirmed']);
  });

  test('listSessionRoster surfaces current active roster ahead of historical cancellations', async () => {
    const { session } = await seedSession({ maxPlayers: 1 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });

    await testDb.insert(users).values([userA, userB]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);

    const roster = await listSessionRoster(session.id, testDb);

    expect(roster).toHaveLength(2);
    expect(roster[0]?.userId).toBe(userB.id);
    expect(roster[0]?.responseStatus).toBe('confirmed');
    expect(roster[1]?.userId).toBe(userA.id);
    expect(roster[1]?.responseStatus).toBe('cancelled');
  });
});
