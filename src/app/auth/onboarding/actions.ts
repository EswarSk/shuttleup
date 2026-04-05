'use server';

import { redirect } from 'next/navigation';

import { internalApiJson } from '@/lib/api/client';

export async function finishOnboardingAction() {
  const response = await internalApiJson<{ redirectTo: string }>('/api/auth/onboarding', {
    method: 'POST',
    body: JSON.stringify({}),
  });

  redirect(response.redirectTo);
}
