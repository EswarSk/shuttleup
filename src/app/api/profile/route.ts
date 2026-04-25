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
    venueAccountName?: string;
  };

  const fullName = String(body.fullName || user.fullName).trim();
  const skillLevel = body.skillLevel || user.skillLevel;
  const venueAccountName = typeof body.venueAccountName === 'string' ? body.venueAccountName.trim() : (user.venueAccountName ?? '');

  if (!fullName) {
    return NextResponse.json({ error: 'Full name cannot be empty.' }, { status: 400 });
  }

  updateLocalProfile({
    userId: user.id,
    fullName,
    skillLevel,
    venueAccountName,
  });

  return NextResponse.json({ ok: true, redirectTo: '/app/profile?notice=Profile%20updated.' });
}

export async function GET() {
  const user = await getCurrentUser();

  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  return NextResponse.json({ user });
}
