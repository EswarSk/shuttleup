'use server';

import { redirect } from 'next/navigation';

import { internalApiJson } from '@/lib/api/client';

export async function finishOnboardingAction(formData: FormData) {
  const skillLevel = String(formData.get('skillLevel') || '').trim();
  const venueAccountName = String(formData.get('venueAccountName') || '').trim();

  const response = await internalApiJson<{ redirectTo: string }>('/api/auth/onboarding', {
    method: 'POST',
    body: JSON.stringify({ skillLevel, venueAccountName }),
  });

  redirect(response.redirectTo);
}
