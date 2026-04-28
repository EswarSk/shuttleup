'use server';

import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';

export async function updateSessionAction(sessionId: string, formData: FormData) {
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

  const response = await internalApiFetch(`/api/sessions/${sessionId}`, {
    method: 'PATCH',
    body: JSON.stringify(payload),
  });

  const body = (await response.json()) as { ok?: boolean; error?: string };

  if (!response.ok) {
    redirect(
      `/app/sessions/${sessionId}/admin/edit?notice=${encodeURIComponent(body.error ?? 'Unable to update session.')}&noticeType=error`
    );
  }

  redirect(
    `/app/sessions/${sessionId}/admin?notice=${encodeURIComponent('Session updated successfully.')}`
  );
}
