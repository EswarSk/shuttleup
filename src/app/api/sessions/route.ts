import { NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/session';
import { createLocalSession, getPrimaryGroupId } from '@/lib/dev/local-app-store';

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const groupId = getPrimaryGroupId();

  if (!groupId) {
    return NextResponse.json({ error: 'No active group available.' }, { status: 400 });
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

  if (!title) {
    return NextResponse.json({ error: 'Add a session title before publishing.' }, { status: 400 });
  }

  if (!date || !startTime || !endTime) {
    return NextResponse.json({ error: 'Date, start time, and end time are required.' }, { status: 400 });
  }

  const startAt = new Date(`${date}T${startTime}:00`);
  const endAt = new Date(`${date}T${endTime}:00`);
  const sessionDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
    return NextResponse.json({ error: 'Enter a valid date and time range.' }, { status: 400 });
  }

  if (endAt <= startAt) {
    return NextResponse.json({ error: 'End time must be after start time.' }, { status: 400 });
  }

  const sessionId = createLocalSession({
    groupId,
    createdByUserId: user.id,
    title,
    venueId: body.venueId ?? null,
    sessionDate,
    startAt,
    endAt,
    timezone: 'America/New_York',
    sessionType: body.sessionType ?? 'doubles',
    maxPlayers: Number(body.maxPlayers ?? 8),
    courtsBooked: Number(body.courtsBooked ?? 2),
    costPerPlayer: Number(body.costPerPlayer ?? 0),
    paymentRecipientName: body.paymentRecipientName ? String(body.paymentRecipientName).trim() : null,
    paymentRecipientZelle: body.paymentRecipientZelle ? String(body.paymentRecipientZelle).trim() : null,
    waitlistMode: body.waitlistMode ?? 'auto_confirm',
    notes: body.notes ? String(body.notes).trim() : null,
  });

  return NextResponse.json({ ok: true, sessionId, redirectTo: `/app/sessions/${sessionId}?notice=Session%20created.` });
}
