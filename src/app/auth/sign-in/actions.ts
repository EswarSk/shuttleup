'use server';

import { redirect } from 'next/navigation';

import { signInAsUser } from '@/lib/auth/session';
import { seedUsers } from '@/lib/dev/seed-data';

export async function signInAction(formData: FormData) {
  const userId = String(formData.get('userId'));
  const user = seedUsers.find((candidate) => candidate.id === userId);

  if (!user) {
    redirect('/auth/sign-in');
  }

  await signInAsUser(user.id);
  redirect('/app');
}
