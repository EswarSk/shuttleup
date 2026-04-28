import { eq } from 'drizzle-orm';
import { revalidatePath } from 'next/cache';

import { db } from '@/db/client';
import { groupMemberships, groupVenues, groups, sessionParticipants, sessions, users, venues } from '@/db/schema';
import { seedGroupVenues, seedGroups, seedMemberships, seedParticipants, seedSessions, seedUsers, seedVenues } from '@/lib/dev/seed-data';
import { createId } from '@/lib/id';

let localStateInitialized = false;

function ensureSeedData() {
  const existingUsers = db.select().from(users).all();

  if (existingUsers.length > 0) {
    localStateInitialized = true;
    return;
  }

  db.insert(users).values(seedUsers).run();
  db.insert(groups).values(seedGroups).run();
  db.insert(venues).values(seedVenues).run();
  db.insert(groupMemberships).values(seedMemberships).run();
  db.insert(groupVenues).values(seedGroupVenues).run();
  db.insert(sessions).values(seedSessions).run();
  db.insert(sessionParticipants).values(seedParticipants).run();
  localStateInitialized = true;
}

export function initializeLocalAppState() {
  if (localStateInitialized) {
    return;
  }

  ensureSeedData();
}

initializeLocalAppState();

export function createLocalSession(input: {
  groupId: string;
  createdByUserId: string;
  title: string;
  venueId: string | null;
  sessionDate: Date;
  startAt: Date;
  endAt: Date;
  timezone: string;
  sessionType: 'doubles' | 'singles' | 'mixed';
  maxPlayers: number;
  courtsBooked: number;
  costPerPlayer: number;
  paymentRecipientName?: string | null;
  paymentRecipientZelle?: string | null;
  waitlistMode: 'auto_confirm' | 'offer_then_confirm';
  notes: string | null;
}) {
  ensureSeedData();

  const id = createId();

  db.insert(sessions)
    .values({
      id,
      groupId: input.groupId,
      venueId: input.venueId,
      title: input.title,
      sessionDate: input.sessionDate,
      startAt: input.startAt,
      endAt: input.endAt,
      timezone: input.timezone,
      sessionType: input.sessionType,
      maxPlayers: input.maxPlayers,
      courtsBooked: input.courtsBooked,
      costPerPlayer: input.costPerPlayer,
      paymentAmountCents: input.costPerPlayer > 0 ? input.costPerPlayer * 100 : null,
      paymentRecipientName: input.paymentRecipientName ?? null,
      paymentRecipientZelle: input.paymentRecipientZelle ?? null,
      waitlistMode: input.waitlistMode,
      autoPromoteEnabled: true,
      notes: input.notes,
      sessionStatus: 'upcoming',
      createdByUserId: input.createdByUserId,
    })
    .run();

  revalidatePath('/app');
  revalidatePath('/app/sessions');

  return id;
}

export function updateLocalSession(input: {
  sessionId: string;
  title: string;
  venueId: string | null;
  sessionDate: Date;
  startAt: Date;
  endAt: Date;
  sessionType: 'doubles' | 'singles' | 'mixed';
  maxPlayers: number;
  courtsBooked: number;
  costPerPlayer: number;
  paymentRecipientName: string | null;
  paymentRecipientZelle: string | null;
  waitlistMode: 'auto_confirm' | 'offer_then_confirm';
  notes: string | null;
}) {
  db.update(sessions)
    .set({
      title: input.title,
      venueId: input.venueId,
      sessionDate: input.sessionDate,
      startAt: input.startAt,
      endAt: input.endAt,
      sessionType: input.sessionType,
      maxPlayers: input.maxPlayers,
      courtsBooked: input.courtsBooked,
      costPerPlayer: input.costPerPlayer,
      paymentAmountCents: input.costPerPlayer > 0 ? input.costPerPlayer * 100 : null,
      paymentRecipientName: input.paymentRecipientName,
      paymentRecipientZelle: input.paymentRecipientZelle,
      waitlistMode: input.waitlistMode,
      notes: input.notes,
      updatedAt: new Date(),
    })
    .where(eq(sessions.id, input.sessionId))
    .run();

  revalidatePath('/app');
  revalidatePath('/app/sessions');
  revalidatePath(`/app/sessions/${input.sessionId}`);
  revalidatePath(`/app/sessions/${input.sessionId}/admin`);
}

export function updateLocalProfile(input: {
  userId: string;
  fullName: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  venueAccountName?: string;
}) {
  ensureSeedData();

  db.update(users)
    .set({
      fullName: input.fullName,
      skillLevel: input.skillLevel,
      venueAccountName: input.venueAccountName ?? null,
      updatedAt: new Date(),
    })
    .where(eq(users.id, input.userId))
    .run();

  revalidatePath('/app');
  revalidatePath('/app/profile');
  revalidatePath('/app/sessions');
}

export function getPrimaryGroupId() {
  ensureSeedData();
  const group = db.select().from(groups).limit(1).get();
  return group?.id ?? seedGroups[0]?.id ?? null;
}

export function getVenuesForSelection() {
  ensureSeedData();
  return db.select().from(venues).all();
}

export function getSuggestedSessionDefaults() {
  const now = new Date();
  const sessionDate = new Date(now);
  sessionDate.setDate(sessionDate.getDate() + 2);
  sessionDate.setHours(19, 0, 0, 0);

  const endAt = new Date(sessionDate);
  endAt.setHours(21, 0, 0, 0);

  return {
    sessionDate,
    startAt: sessionDate,
    endAt,
    timezone: 'America/New_York' as const,
  };
}
