import { cookies } from 'next/headers';

import { seedUsers } from '@/lib/dev/seed-data';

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

  return seedUsers.find((user) => user.id === userId) ?? null;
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
