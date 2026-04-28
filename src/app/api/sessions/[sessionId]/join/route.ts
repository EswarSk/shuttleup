import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/auth/session';
import { joinSession } from '@/lib/roster/service';

export async function POST(_: Request, context: { params: Promise<{ sessionId: string }> }) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  try {
    await joinSession({ sessionId, userId });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to join session.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=You%20joined%20the%20session.` });
}
