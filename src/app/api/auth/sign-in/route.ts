import { NextResponse } from 'next/server';

import { signInAsUser } from '@/lib/auth/session';
import { seedCredentials } from '@/lib/dev/seed-data';

export async function POST(request: Request) {
  const body = (await request.json()) as { email?: string; password?: string };
  const email = String(body.email || '').trim().toLowerCase();
  const password = String(body.password || '');
  const credential = seedCredentials.find((candidate) => candidate.email === email && candidate.password === password);

  if (!credential) {
    return NextResponse.json(
      {
        error: {
          code: 'INVALID_CREDENTIALS',
          message: 'Invalid email or password.',
        },
      },
      { status: 401 }
    );
  }

  await signInAsUser(credential.userId);

  return NextResponse.json({
    data: {
      userId: credential.userId,
      next: {
        onboardingRequired: false,
      },
    },
  });
}
