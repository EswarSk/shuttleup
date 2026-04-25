import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/auth/session';
import { getNotifications, markRead } from '@/lib/notifications/service';

export async function GET() {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const items = await getNotifications(userId);
  return NextResponse.json({ notifications: items });
}

export async function PATCH(request: Request) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as { id?: unknown };

  if (!body.id || typeof body.id !== 'string') {
    return NextResponse.json({ error: 'Missing or invalid notification id' }, { status: 400 });
  }

  await markRead(body.id);
  return NextResponse.json({ ok: true });
}
