'use server';

import { revalidatePath } from 'next/cache';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';

import { demoUserCookieName, getCurrentDemoUserId } from '@/lib/dev/current-user';
import { acceptPromotion, cancelParticipation, joinSession } from '@/lib/roster/service';

function revalidateSessionViews(sessionId: string) {
  revalidatePath('/app');
  revalidatePath('/app/sessions');
  revalidatePath(`/app/sessions/${sessionId}`);
}

export async function joinSessionAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const currentUserId = await getCurrentDemoUserId();

  await joinSession({
    sessionId,
    userId: currentUserId,
  });

  revalidateSessionViews(sessionId);
  redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('You joined the session.')}`);
}

export async function cancelParticipationAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const currentUserId = await getCurrentDemoUserId();

  await cancelParticipation({
    sessionId,
    userId: currentUserId,
  });

  revalidateSessionViews(sessionId);
  redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('Your RSVP was removed.')}`);
}

export async function acceptPromotionAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const currentUserId = await getCurrentDemoUserId();

  await acceptPromotion({
    sessionId,
    userId: currentUserId,
  });

  revalidateSessionViews(sessionId);
  redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('Seat accepted. You are confirmed.')}`);
}

export async function declinePromotionAction(formData: FormData) {
  const sessionId = String(formData.get('sessionId'));
  const currentUserId = await getCurrentDemoUserId();

  await cancelParticipation({
    sessionId,
    userId: currentUserId,
  });

  revalidateSessionViews(sessionId);
  redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('You passed on the offered seat.')}`);
}

export async function setDemoUserAction(formData: FormData) {
  const userId = String(formData.get('userId'));
  const sessionId = String(formData.get('sessionId') || '');
  const cookieStore = await cookies();

  cookieStore.set(demoUserCookieName, userId, {
    path: '/',
    httpOnly: false,
    sameSite: 'lax',
  });

  revalidatePath('/app');
  revalidatePath('/app/sessions');

  if (sessionId) {
    revalidatePath(`/app/sessions/${sessionId}`);
    redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('Switched demo player.')}`);
  }

  redirect('/app/sessions?notice=' + encodeURIComponent('Switched demo player.'));
}
