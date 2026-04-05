'use server';

import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';

export async function signUpAction() {
  const response = await internalApiFetch('/api/auth/sign-up', {
    method: 'POST',
    body: JSON.stringify({}),
  });

  const payload = (await response.json()) as { error?: { message?: string } };

  redirect(`/auth/sign-up?notice=${encodeURIComponent(payload.error?.message ?? 'Sign up is unavailable in test mode.')}`);
}
