'use server';

import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';
import { signInAsUser } from '@/lib/auth/session';

export async function signInAction(formData: FormData) {
  const email = String(formData.get('email') || '').trim();
  const password = String(formData.get('password') || '');
  const next = String(formData.get('next') || '').trim();

  const response = await internalApiFetch('/api/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify({ email, password }),
  });

  const payload = (await response.json()) as {
    data?: { userId?: string; next?: { onboardingRequired?: boolean } };
    error?: { message?: string };
  };

  if (!response.ok) {
    redirect(`/auth/sign-in?notice=${encodeURIComponent(payload.error?.message ?? 'Unable to sign in.')}&noticeType=error`);
  }

  if (payload.data?.userId) {
    await signInAsUser(payload.data.userId);
  }

  if (payload.data?.next?.onboardingRequired) {
    redirect('/auth/onboarding');
  }

  // Safe redirect: only allow relative paths that start with / but not //
  if (next.startsWith('/') && !next.startsWith('//')) {
    redirect(next);
  }

  redirect('/app');
}
