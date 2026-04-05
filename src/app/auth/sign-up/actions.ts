'use server';

import { redirect } from 'next/navigation';

import { internalApiJson } from '@/lib/api/client';

export async function signUpAction(formData: FormData) {
  const userId = String(formData.get('userId'));

  const response = await internalApiJson<{ redirectTo: string }>('/api/auth/sign-up', {
    method: 'POST',
    body: JSON.stringify({ userId }),
  });

  redirect(response.redirectTo);
}
