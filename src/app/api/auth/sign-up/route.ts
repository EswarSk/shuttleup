import { NextResponse } from 'next/server';

import { signInAsUser } from '@/lib/auth/session';
import { seedUsers } from '@/lib/dev/seed-data';

export async function POST(request: Request) {
  const body = (await request.json()) as { userId?: string };
  const user = seedUsers.find((candidate) => candidate.id === body.userId);

  if (!user) {
    return NextResponse.json({ error: 'Invalid demo user' }, { status: 400 });
  }

  await signInAsUser(user.id);

  return NextResponse.json({ ok: true, userId: user.id, redirectTo: '/auth/onboarding' });
}
