import { eq } from 'drizzle-orm';
import { cookies } from 'next/headers';

import { db } from '@/db/client';
import { users } from '@/db/schema';

const AUTH_COOKIE = 'shuttleup-auth-user';

export async function getCurrentUserId() {
  const cookieStore = await cookies();
  return cookieStore.get(AUTH_COOKIE)?.value ?? null;
}

export async function getCurrentUser() {
  const userId = await getCurrentUserId();

  if (!userId) {
    return null;
  }

  const row = db.select().from(users).where(eq(users.id, userId)).get();

  if (!row) {
    return null;
  }

  return {
    id: row.id,
    fullName: row.fullName,
    email: row.email ?? null,
    avatarUrl: row.avatarUrl ?? null,
    skillLevel: row.skillLevel,
    status: row.status,
    venueAccountName: row.venueAccountName ?? null,
  };
}

export async function requireCurrentUser() {
  const user = await getCurrentUser();

  if (!user) {
    return null;
  }

  return user;
}

export async function signInAsUser(userId: string) {
  const cookieStore = await cookies();
  cookieStore.set(AUTH_COOKIE, userId, {
    path: '/',
    httpOnly: true,
    sameSite: 'lax',
  });
}

export async function signOutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
}

export const authCookieName = AUTH_COOKIE;
