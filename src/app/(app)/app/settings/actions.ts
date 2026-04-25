'use server';

import { redirect } from 'next/navigation';

import { signOutUser } from '@/lib/auth/session';

export async function signOutAction() {
  await signOutUser();
  redirect('/auth/sign-in');
}
