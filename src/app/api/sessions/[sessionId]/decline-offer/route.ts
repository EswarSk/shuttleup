import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/auth/session';
import { cancelParticipation } from '@/lib/roster/service';

export async function POST(_: Request, context: { params: Promise<{ sessionId: string }> }) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  await cancelParticipation({ sessionId, userId });

  return NextResponse.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=You%20passed%20on%20the%20offered%20seat.` });
}
