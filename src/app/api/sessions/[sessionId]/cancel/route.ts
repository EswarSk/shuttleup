import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/auth/session';
import { cancelParticipation } from '@/lib/roster/service';

export async function POST(_: Request, context: { params: Promise<{ sessionId: string }> }) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  try {
    await cancelParticipation({ sessionId, userId });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to cancel participation.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=Your%20RSVP%20was%20removed.` });
}
