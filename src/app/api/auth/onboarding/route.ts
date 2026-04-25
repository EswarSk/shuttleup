import { eq } from 'drizzle-orm';
import { NextResponse } from 'next/server';

import { db } from '@/db/client';
import { users } from '@/db/schema';
import { getCurrentUserId } from '@/lib/auth/session';

export async function POST(request: Request) {
  const userId = await getCurrentUserId();

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const body = (await request.json()) as {
    skillLevel?: string;
    venueAccountName?: string;
  };

  const skillLevel = body.skillLevel as 'beginner' | 'intermediate' | 'advanced' | 'competitive' | undefined;
  const venueAccountName = typeof body.venueAccountName === 'string' ? body.venueAccountName.trim() : undefined;

  const validSkillLevels = ['beginner', 'intermediate', 'advanced', 'competitive'];

  const updateData: {
    updatedAt: Date;
    skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
    venueAccountName?: string;
  } = {
    updatedAt: new Date(),
  };

  if (skillLevel && validSkillLevels.includes(skillLevel)) {
    updateData.skillLevel = skillLevel;
  }

  if (venueAccountName !== undefined) {
    updateData.venueAccountName = venueAccountName;
  }

  db.update(users).set(updateData).where(eq(users.id, userId)).run();

  return NextResponse.json({ ok: true, redirectTo: '/app' });
}
