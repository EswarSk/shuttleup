import { eq, and } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db/client';
import { sessionParticipants, sessions } from '@/db/schema';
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

  const participant = db
    .select({ paymentStatus: sessionParticipants.paymentStatus })
    .from(sessionParticipants)
    .where(and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.userId, userId)))
    .get();

  return NextResponse.json({
    payment_amount_cents: session.paymentAmountCents,
    payment_recipient_name: session.paymentRecipientName,
    payment_recipient_zelle: session.paymentRecipientZelle,
    my_payment_status: participant?.paymentStatus ?? 'pending',
  });
}

export async function PATCH(request: Request, context: RouteContext) {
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

  if (typeof body !== 'object' || body === null || !('action' in body)) {
    return NextResponse.json({ error: 'Missing action' }, { status: 400 });
  }

  const { action } = body as { action: unknown; userId?: unknown };

  if (action === 'mark_sent') {
    const participant = db
      .select({ id: sessionParticipants.id, responseStatus: sessionParticipants.responseStatus })
      .from(sessionParticipants)
      .where(and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.userId, userId)))
      .get();

    if (!participant) {
      return NextResponse.json({ error: 'Participant not found' }, { status: 404 });
    }

    if (participant.responseStatus !== 'confirmed') {
      return NextResponse.json({ error: 'Only confirmed participants can mark payment as sent' }, { status: 403 });
    }

    await db
      .update(sessionParticipants)
      .set({ paymentStatus: 'sent', updatedAt: new Date() })
      .where(eq(sessionParticipants.id, participant.id));

    return NextResponse.json({ ok: true });
  }

  if (action === 'confirm') {
    const { userId: targetUserId } = body as { action: unknown; userId?: unknown };

    if (typeof targetUserId !== 'string' || !targetUserId) {
      return NextResponse.json({ error: 'Missing userId for confirm action' }, { status: 400 });
    }

    // Only session organizer may confirm payments
    const session = db
      .select({ createdByUserId: sessions.createdByUserId })
      .from(sessions)
      .where(eq(sessions.id, sessionId))
      .get();

    if (!session) {
      return NextResponse.json({ error: 'Session not found' }, { status: 404 });
    }

    if (session.createdByUserId !== userId) {
      return NextResponse.json({ error: 'Forbidden: only the session organizer can confirm payments' }, { status: 403 });
    }

    const participant = db
      .select({ id: sessionParticipants.id })
      .from(sessionParticipants)
      .where(and(eq(sessionParticipants.sessionId, sessionId), eq(sessionParticipants.userId, targetUserId)))
      .get();

    if (!participant) {
      return NextResponse.json({ error: 'Participant not found' }, { status: 404 });
    }

    await db
      .update(sessionParticipants)
      .set({ paymentStatus: 'confirmed', updatedAt: new Date() })
      .where(eq(sessionParticipants.id, participant.id));

    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: `Unknown action: ${String(action)}` }, { status: 400 });
}
