import { NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/session';
import { getSessionDetail } from '@/lib/data/session-detail';
import { updateLocalSession } from '@/lib/dev/local-app-store';
import { fillOpenSlotsFromWaitlist } from '@/lib/roster/service';

export async function GET(_: Request, context: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await context.params;
  const session = getSessionDetail(sessionId);

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  return NextResponse.json({ session });
}

export async function PATCH(request: Request, context: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await context.params;
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const session = getSessionDetail(sessionId);

  if (!session) {
    return NextResponse.json({ error: 'Session not found' }, { status: 404 });
  }

  if (session.createdByUserId !== user.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const body = (await request.json()) as {
    title?: string;
    venueId?: string | null;
    date?: string;
    startTime?: string;
    endTime?: string;
    sessionType?: 'doubles' | 'singles' | 'mixed';
    waitlistMode?: 'auto_confirm' | 'offer_then_confirm';
    maxPlayers?: number;
    courtsBooked?: number;
    costPerPlayer?: number;
    paymentRecipientName?: string | null;
    paymentRecipientZelle?: string | null;
    notes?: string | null;
  };

  const title = String(body.title || '').trim();
  const date = String(body.date || '');
  const startTime = String(body.startTime || '');
  const endTime = String(body.endTime || '');

  if (!title) return NextResponse.json({ error: 'Session title is required.' }, { status: 400 });
  if (!date || !startTime || !endTime) return NextResponse.json({ error: 'Date, start time, and end time are required.' }, { status: 400 });

  const startAt = new Date(`${date}T${startTime}:00`);
  const endAt = new Date(`${date}T${endTime}:00`);
  const sessionDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
    return NextResponse.json({ error: 'Invalid date or time.' }, { status: 400 });
  }

  if (endAt <= startAt) {
    return NextResponse.json({ error: 'End time must be after start time.' }, { status: 400 });
  }

  const newMaxPlayers = Number(body.maxPlayers ?? session.maxPlayers);
  const prevMaxPlayers = session.maxPlayers;
  const occupiedSlots = session.confirmed.length + session.promotionPending.length + session.guestCount;

  if (!Number.isInteger(newMaxPlayers) || newMaxPlayers <= 0) {
    return NextResponse.json({ error: 'Max players must be a positive whole number.' }, { status: 400 });
  }

  if (newMaxPlayers < occupiedSlots) {
    return NextResponse.json(
      {
        error: `Max players cannot be less than current occupied slots (${occupiedSlots}).`,
      },
      { status: 400 }
    );
  }

  updateLocalSession({
    sessionId,
    title,
    venueId: body.venueId ?? null,
    sessionDate,
    startAt,
    endAt,
    sessionType: body.sessionType ?? 'doubles',
    maxPlayers: newMaxPlayers,
    courtsBooked: Number(body.courtsBooked ?? session.courtsBooked),
    costPerPlayer: Number(body.costPerPlayer ?? 0),
    paymentRecipientName: body.paymentRecipientName ? String(body.paymentRecipientName).trim() : null,
    paymentRecipientZelle: body.paymentRecipientZelle ? String(body.paymentRecipientZelle).trim() : null,
    waitlistMode: body.waitlistMode ?? session.waitlistMode,
    notes: body.notes ? String(body.notes).trim() : null,
  });

  // If capacity increased, offer new slots to waitlisted players
  if (newMaxPlayers > prevMaxPlayers) {
    await fillOpenSlotsFromWaitlist(sessionId, user.id);
  }

  return NextResponse.json({ ok: true });
}
