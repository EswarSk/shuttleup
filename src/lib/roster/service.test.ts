import { randomUUID } from 'node:crypto';

import { eq } from 'drizzle-orm';
import { beforeEach, describe, expect, test } from 'vitest';

import { groups, sessionGuests, sessionParticipantEvents, sessionParticipants, sessions, users } from '@/db/schema';

import { acceptPromotion, cancelParticipation, fillOpenSlotsFromWaitlist, joinSession, listSessionRoster } from './service';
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

  // ── Guest interaction tests ──────────────────────────────────────────────────

  test('guest occupies a confirmed slot, causing the next player to be waitlisted', async () => {
    // Session max=2: A confirmed, 1 guest added → session full → B must waitlist
    const { session } = await seedSession({ maxPlayers: 2 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });

    await testDb.insert(users).values([userA, userB]);
    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);

    // Simulate host A adding a guest (occupies 1 slot)
    await testDb.insert(sessionGuests).values({
      id: randomUUID(),
      sessionId: session.id,
      hostUserId: userA.id,
      guestName: 'Guest Person',
      guestVenueAccountName: 'Guest Account',
      paymentStatus: 'pending',
    });

    // B joins — session is now full (1 confirmed + 1 guest = 2/2)
    const b = await joinSession({ sessionId: session.id, userId: userB.id }, testDb);

    expect(b.status).toBe('waitlisted');
    expect(b.waitlistPosition).toBe(1);
  });

  test('cancelling the host removes their guests and opens the slot for the next waitlisted player', async () => {
    // Session max=2: A confirmed, A's guest fills last slot → B waitlisted
    // A cancels → guest removed → B auto-promoted
    const { session } = await seedSession({ maxPlayers: 2, waitlistMode: 'auto_confirm' });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });

    await testDb.insert(users).values([userA, userB]);
    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);

    await testDb.insert(sessionGuests).values({
      id: randomUUID(),
      sessionId: session.id,
      hostUserId: userA.id,
      guestName: 'Guest Person',
      guestVenueAccountName: 'Guest Account',
      paymentStatus: 'pending',
    });

    const b = await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    expect(b.status).toBe('waitlisted');

    // A cancels — should delete their guest and promote B
    await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);

    const participantB = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userB.id),
    });
    expect(participantB?.responseStatus).toBe('confirmed');

    // Guest should be gone
    const remainingGuests = await testDb.query.sessionGuests.findMany({
      where: eq(sessionGuests.sessionId, session.id),
    });
    expect(remainingGuests).toHaveLength(0);
  });

  test('promoted_pending slot counts as occupied so new joins cannot overfill the session', async () => {
    // max=2: A confirmed, B confirmed, C waitlisted
    // A cancels → C becomes promoted_pending (offer_then_confirm)
    // State: B confirmed (1), C promoted_pending (1) → 2/2 full
    // D joins → must be waitlisted because promoted_pending occupies the freed slot
    const { session } = await seedSession({ maxPlayers: 2, waitlistMode: 'offer_then_confirm', promotionWindowMinutes: 30 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });
    const userD = buildUser({ fullName: 'D' });

    await testDb.insert(users).values([userA, userB, userC, userD]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb); // confirmed
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb); // confirmed
    await joinSession({ sessionId: session.id, userId: userC.id }, testDb); // waitlisted

    // A cancels → C gets the offer (promoted_pending)
    await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);

    const participantC = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userC.id),
    });
    expect(participantC?.responseStatus).toBe('promoted_pending');

    // B confirmed + C promoted_pending = 2/2, session full
    // D joins → must be waitlisted, not confirmed
    const d = await joinSession({ sessionId: session.id, userId: userD.id }, testDb);
    expect(d.status).toBe('waitlisted');
  });

  // ── fillOpenSlotsFromWaitlist tests ──────────────────────────────────────────

  test('fillOpenSlotsFromWaitlist promotes multiple waitlisted players to fill all open slots', async () => {
    // Session starts max=2: A B confirmed, C D E waitlisted
    // Capacity expands to 4 → 2 open slots → C and D promoted
    const { session } = await seedSession({ maxPlayers: 2, waitlistMode: 'auto_confirm' });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });
    const userD = buildUser({ fullName: 'D' });
    const userE = buildUser({ fullName: 'E' });

    await testDb.insert(users).values([userA, userB, userC, userD, userE]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb); // confirmed
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb); // confirmed
    await joinSession({ sessionId: session.id, userId: userC.id }, testDb); // waitlisted pos 1
    await joinSession({ sessionId: session.id, userId: userD.id }, testDb); // waitlisted pos 2
    await joinSession({ sessionId: session.id, userId: userE.id }, testDb); // waitlisted pos 3

    // Expand capacity by 2
    await testDb.update(sessions).set({ maxPlayers: 4 }).where(eq(sessions.id, session.id));

    const { promoted } = await fillOpenSlotsFromWaitlist(session.id, null, testDb);
    expect(promoted).toBe(2);

    const allParticipants = await testDb.query.sessionParticipants.findMany({
      where: eq(sessionParticipants.sessionId, session.id),
    });

    const confirmed = allParticipants.filter((p) => p.responseStatus === 'confirmed');
    const waitlisted = allParticipants.filter((p) => p.responseStatus === 'waitlisted');

    expect(confirmed).toHaveLength(4); // A B C D now confirmed
    expect(waitlisted).toHaveLength(1); // E still waiting
  });

  test('fillOpenSlotsFromWaitlist stops at capacity and does not over-promote', async () => {
    const { session } = await seedSession({ maxPlayers: 2, waitlistMode: 'auto_confirm' });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });

    await testDb.insert(users).values([userA, userB, userC]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userC.id }, testDb);

    // Session is exactly full (2/2). No open slots.
    const { promoted } = await fillOpenSlotsFromWaitlist(session.id, null, testDb);
    expect(promoted).toBe(0);

    const participantC = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userC.id),
    });
    expect(participantC?.responseStatus).toBe('waitlisted');
  });

  test('fillOpenSlotsFromWaitlist in offer_then_confirm mode issues slot offers not direct confirmations', async () => {
    const { session } = await seedSession({ maxPlayers: 3, waitlistMode: 'offer_then_confirm', promotionWindowMinutes: 30 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });
    const userD = buildUser({ fullName: 'D' });

    await testDb.insert(users).values([userA, userB, userC, userD]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userC.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userD.id }, testDb);
    // A B C confirmed, D waitlisted

    // Increase capacity to 4 — D should get an offer (promoted_pending)
    await testDb.update(sessions).set({ maxPlayers: 4 }).where(eq(sessions.id, session.id));

    const { promoted } = await fillOpenSlotsFromWaitlist(session.id, null, testDb);
    expect(promoted).toBe(1);

    const participantD = await testDb.query.sessionParticipants.findFirst({
      where: eq(sessionParticipants.userId, userD.id),
    });
    expect(participantD?.responseStatus).toBe('promoted_pending');
  });

  test('rejoining after cancellation gets confirmed if capacity is available or waitlisted if not', async () => {
    const { session } = await seedSession({ maxPlayers: 1 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });

    await testDb.insert(users).values([userA, userB]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    // A confirmed, B waitlisted

    await cancelParticipation({ sessionId: session.id, userId: userA.id }, testDb);
    // B auto-promoted to confirmed

    // A rejoins — B has the slot, A should be waitlisted
    const aRejoin = await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    expect(aRejoin.status).toBe('waitlisted');
  });

  test('waitlist position is contiguous and sequential across multiple joins', async () => {
    const { session } = await seedSession({ maxPlayers: 1 });
    const userA = buildUser({ fullName: 'A' });
    const userB = buildUser({ fullName: 'B' });
    const userC = buildUser({ fullName: 'C' });
    const userD = buildUser({ fullName: 'D' });

    await testDb.insert(users).values([userA, userB, userC, userD]);

    await joinSession({ sessionId: session.id, userId: userA.id }, testDb);
    const b = await joinSession({ sessionId: session.id, userId: userB.id }, testDb);
    const c = await joinSession({ sessionId: session.id, userId: userC.id }, testDb);
    const d = await joinSession({ sessionId: session.id, userId: userD.id }, testDb);

    expect(b.waitlistPosition).toBe(1);
    expect(c.waitlistPosition).toBe(2);
    expect(d.waitlistPosition).toBe(3);
  });
});
