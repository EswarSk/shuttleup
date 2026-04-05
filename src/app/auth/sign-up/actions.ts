'use server';

import { redirect } from 'next/navigation';

import { signInAsUser } from '@/lib/auth/session';
import { seedUsers } from '@/lib/dev/seed-data';

export async function signUpAction(formData: FormData) {
  const userId = String(formData.get('userId'));
  const selectedUser = seedUsers.find((user) => user.id === userId) ?? seedUsers[0];

  if (!selectedUser) {
    redirect('/auth/sign-up');
  }

  await signInAsUser(selectedUser.id);
  redirect('/auth/onboarding');
}
