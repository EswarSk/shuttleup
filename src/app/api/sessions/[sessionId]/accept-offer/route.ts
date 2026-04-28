import { NextResponse } from 'next/server';

import { getCurrentUserId } from '@/lib/auth/session';
import { acceptPromotion } from '@/lib/roster/service';

export async function POST(_: Request, context: { params: Promise<{ sessionId: string }> }) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { sessionId } = await context.params;

  try {
    await acceptPromotion({ sessionId, userId });
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Unable to accept promotion.';
    return NextResponse.json({ error: message }, { status: 400 });
  }

  return NextResponse.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=Seat%20accepted.%20You%20are%20confirmed.` });
}
