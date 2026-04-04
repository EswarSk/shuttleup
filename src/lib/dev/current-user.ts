import { cookies } from 'next/headers';

import { seedUsers } from '@/lib/dev/seed-data';

const DEMO_USER_COOKIE = 'shuttleup-demo-user';

export async function getCurrentDemoUserId() {
  const cookieStore = await cookies();
  const preferredUserId = cookieStore.get(DEMO_USER_COOKIE)?.value;

  if (preferredUserId && seedUsers.some((user) => user.id === preferredUserId)) {
    return preferredUserId;
  }

  return seedUsers[0]!.id;
}

export function getDemoUserOptions() {
  return seedUsers.map((user) => ({
    id: user.id,
    fullName: user.fullName,
  }));
}

export const demoUserCookieName = DEMO_USER_COOKIE;
