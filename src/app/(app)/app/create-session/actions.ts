'use server';

import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';

export async function createSessionAction(formData: FormData) {
  const payload = {
    title: String(formData.get('title') || '').trim(),
    venueId: String(formData.get('venueId') || '') || null,
    date: String(formData.get('date') || ''),
    startTime: String(formData.get('startTime') || ''),
    endTime: String(formData.get('endTime') || ''),
    sessionType: String(formData.get('sessionType') || 'doubles'),
    waitlistMode: String(formData.get('waitlistMode') || 'auto_confirm'),
    maxPlayers: Number(formData.get('maxPlayers') || 8),
    courtsBooked: Number(formData.get('courtsBooked') || 2),
    costPerPlayer: Number(formData.get('costPerPlayer') || 0),
    paymentRecipientName: String(formData.get('paymentRecipientName') || '').trim() || null,
    paymentRecipientZelle: String(formData.get('paymentRecipientZelle') || '').trim() || null,
    notes: String(formData.get('notes') || '').trim() || null,
  };

  const response = await internalApiFetch('/api/sessions', {
    method: 'POST',
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as { redirectTo?: string; error?: string };

  if (!response.ok) {
    redirect(`/app/create-session?notice=${encodeURIComponent(body.error ?? 'Unable to create session.')}&noticeType=error`);
  }

  redirect(body.redirectTo ?? '/app/sessions');
}
