import { NextResponse } from 'next/server';

import { getCurrentUser } from '@/lib/auth/session';
import { updateLocalProfile } from '@/lib/dev/local-app-store';

export async function POST(request: Request) {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as {
    fullName?: string;
    skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  };

  const fullName = String(body.fullName || user.fullName).trim();
  const skillLevel = body.skillLevel || user.skillLevel;

  if (!fullName) {
    return NextResponse.json({ error: 'Full name cannot be empty.' }, { status: 400 });
  }

  updateLocalProfile({
    userId: user.id,
    fullName,
    skillLevel,
  });

  return NextResponse.json({ ok: true, redirectTo: '/app/profile?notice=Profile%20updated.' });
}
