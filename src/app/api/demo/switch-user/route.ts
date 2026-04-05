import { NextResponse } from 'next/server';

import { signInAsUser } from '@/lib/auth/session';
import { seedUsers } from '@/lib/dev/seed-data';

export async function POST(request: Request) {
  const body = (await request.json()) as { userId?: string; sessionId?: string };
  const user = seedUsers.find((candidate) => candidate.id === body.userId);

  if (!user) {
    return NextResponse.json({ error: 'Invalid user' }, { status: 400 });
  }

  await signInAsUser(user.id);

  const redirectTo = body.sessionId
    ? `/app/sessions/${body.sessionId}?notice=Switched%20player.`
    : '/app/sessions?notice=Switched%20player.';

  return NextResponse.json({ ok: true, redirectTo });
}
