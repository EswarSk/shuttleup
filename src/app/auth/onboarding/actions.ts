'use server';

import { redirect } from 'next/navigation';

export async function finishOnboardingAction() {
  redirect('/app');
}
