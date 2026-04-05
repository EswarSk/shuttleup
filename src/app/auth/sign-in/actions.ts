'use server';

import { redirect } from 'next/navigation';

import { internalApiJson } from '@/lib/api/client';

export async function signInAction(formData: FormData) {
  const userId = String(formData.get('userId'));

  const response = await internalApiJson<{ redirectTo: string }>('/api/auth/sign-in', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });

  redirect(response.redirectTo);
}
