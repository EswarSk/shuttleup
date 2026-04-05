import { cookies } from 'next/headers';

import { seedUsers } from '@/lib/dev/seed-data';

const AUTH_COOKIE = 'shuttleup-auth-user';

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const userId = cookieStore.get(AUTH_COOKIE)?.value;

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
    httpOnly: false,
    sameSite: 'lax',
  });
}

export async function signOutUser() {
  const cookieStore = await cookies();
  cookieStore.delete(AUTH_COOKIE);
}

export const authCookieName = AUTH_COOKIE;
