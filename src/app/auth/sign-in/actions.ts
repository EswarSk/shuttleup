'use server';

import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';

export async function signInAction(formData: FormData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');

  const response = await internalApiFetch('/api/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  const payload = (await response.json()) as {
    data?: { next?: { onboardingRequired?: boolean } };
    error?: { message?: string };
  };

  if (!response.ok) {
    redirect(`/auth/sign-in?notice=${encodeURIComponent(payload.error?.message ?? 'Unable to sign in.')}`);
  }

  redirect(payload.data?.next?.onboardingRequired ? '/auth/onboarding' : '/app');
}
