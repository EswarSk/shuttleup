import { getCurrentUser, getCurrentUserId } from '@/lib/auth/session';
import { seedUsers } from '@/lib/dev/seed-data';

export async function getCurrentDemoUserId() {
  return getCurrentUserId();
}

export async function getCurrentDemoUser() {
  return getCurrentUser();
}

export function getDemoUserOptions() {
  return seedUsers.map((user) => ({
    id: user.id,
    fullName: user.fullName,
  }));
}

export const demoUserCookieName = 'shuttleup-auth-user';
