import { and, eq, sql } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db/client';
import { sessionParticipants, sessions } from '@/db/schema';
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

  // Verify session exists
  const session = db.select({ id: sessions.id, maxPlayers: sessions.maxPlayers }).from(sessions).where(eq(sessions.id, sessionId)).get();

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  // Verify host is confirmed in this session
  const hostParticipant = db
    .select({ id: sessionParticipants.id, responseStatus: sessionParticipants.responseStatus })
    .from(sessionParticipants)
    .where(and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.userId, userId)))
    .get();

  if (!hostParticipant || hostParticipant.responseStatus !== 'confirmed') {
    return NextResponse.json({ error: 'Host must be a confirmed participant to add a guest' }, { status: 403 });
  }

  // Check remaining capacity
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

  const currentCount = Number(confirmedCount?.count ?? 0);
  if (currentCount >= session.maxPlayers) {
    return NextResponse.json({ error: 'Session is at capacity' }, { status: 409 });
  }

  // NOTE: Guest records require the sessionGuests table or a nullable userId on sessionParticipants.
  // The schema migration for this feature (T-102) must be applied by the DB agent before this
  // route can persist guest records. Return 501 until schema is available.
  void createId(); // reserved for future guest record id
  void guest_name.trim();
  void guest_venue_account_name.trim();

  return NextResponse.json(
    {
      error: 'Guest registration requires a schema migration (sessionGuests table). Contact the DB agent to apply the T-102 migration.',
    },
    { status: 501 }
  );
}
