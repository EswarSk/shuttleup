'use server';

import { redirect } from 'next/navigation';

import { signInAsUser } from '@/lib/auth/session';
import { seedUsers } from '@/lib/dev/seed-data';

export async function signUpAction(formData: FormData) {
  const fallbackUser = seedUsers[0];
  const preferredSkillLevel = String(formData.get('skillLevel') || 'intermediate');

  const matchedUser =
    seedUsers.find((user) => user.skillLevel === preferredSkillLevel) ??
    seedUsers.find((user) => user.id !== fallbackUser?.id) ??
    fallbackUser;

  if (!matchedUser) {
    redirect('/auth/sign-up');
  }

  await signInAsUser(matchedUser.id);
  redirect('/auth/onboarding');
}
