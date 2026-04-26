'use server';

import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';

export async function saveProfileAction(formData: FormData) {
  const fullName = String(formData.get('fullName') || '').trim();
  const skillLevel = String(formData.get('skillLevel') || 'intermediate');
  const venueAccountName = String(formData.get('venueAccountName') || '').trim();

  const response = await internalApiFetch('/api/profile', {
    method: 'POST',
    body: JSON.stringify({ fullName, skillLevel, venueAccountName }),
  });

  const payload = (await response.json()) as { redirectTo?: string; error?: string };

  if (!response.ok) {
    redirect(`/app/profile?notice=${encodeURIComponent(payload.error ?? 'Unable to save profile.')}&noticeType=error`);
  }

  redirect(payload.redirectTo ?? '/app/profile');
}
