'use server';

import { revalidatePath } from 'next/cache';
import { redirect } from 'next/navigation';

import { internalApiFetch } from '@/lib/api/client';

function revalidateSessionViews(sessionId: string) {
  revalidatePath('/app');
  revalidatePath('/app/sessions');
  revalidatePath(`/app/sessions/${sessionId}`);
}

async function postSessionAction(path: string, failureRedirect: string) {
  const response = await internalApiFetch(path, {
    method: 'POST',
    body: JSON.stringify({}),
  });

  const payload = (await response.json()) as { redirectTo?: string; error?: string };

  if (!response.ok) {
    redirect(`${failureRedirect}?notice=${encodeURIComponent(payload.error ?? 'Request failed.')}&noticeType=error`);
  }

  return payload.redirectTo ?? failureRedirect;
}

export async function joinSessionAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const redirectTo = await postSessionAction(`/api/sessions/${sessionId}/join`, `/app/sessions/${sessionId}`);

  revalidateSessionViews(sessionId);
  redirect(redirectTo);
}

export async function cancelParticipationAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const redirectTo = await postSessionAction(`/api/sessions/${sessionId}/cancel`, `/app/sessions/${sessionId}`);

  revalidateSessionViews(sessionId);
  redirect(redirectTo);
}

export async function acceptPromotionAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const redirectTo = await postSessionAction(`/api/sessions/${sessionId}/accept-offer`, `/app/sessions/${sessionId}`);

  revalidateSessionViews(sessionId);
  redirect(redirectTo);
}

export async function declinePromotionAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const redirectTo = await postSessionAction(`/api/sessions/${sessionId}/decline-offer`, `/app/sessions/${sessionId}`);

  revalidateSessionViews(sessionId);
  redirect(redirectTo);
}
