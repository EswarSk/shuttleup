'use server';

import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { createLocalSession, getPrimaryGroupId } from '@/lib/dev/local-app-store';

export async function createSessionAction(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  const groupId = getPrimaryGroupId();

  if (!groupId) {
    redirect('/app');
  }

  const title = String(formData.get('title') || '').trim();
  const venueId = String(formData.get('venueId') || '') || null;
  const date = String(formData.get('date'));
  const startTime = String(formData.get('startTime'));
  const endTime = String(formData.get('endTime'));
  const sessionType = String(formData.get('sessionType') || 'doubles') as 'doubles' | 'singles' | 'mixed';
  const waitlistMode = String(formData.get('waitlistMode') || 'auto_confirm') as 'auto_confirm' | 'offer_then_confirm';
  const maxPlayers = Number(formData.get('maxPlayers') || 8);
  const courtsBooked = Number(formData.get('courtsBooked') || 2);
  const costPerPlayer = Number(formData.get('costPerPlayer') || 0);
  const notes = String(formData.get('notes') || '').trim() || null;

  if (!title) {
    redirect('/app/create-session?notice=' + encodeURIComponent('Add a session title before publishing.'));
  }

  if (!date || !startTime || !endTime) {
    redirect('/app/create-session?notice=' + encodeURIComponent('Date, start time, and end time are required.'));
  }

  const startAt = new Date(`${date}T${startTime}:00`);
  const endAt = new Date(`${date}T${endTime}:00`);
  const sessionDate = new Date(`${date}T00:00:00`);

  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) {
    redirect('/app/create-session?notice=' + encodeURIComponent('Enter a valid date and time range.'));
  }

  if (endAt <= startAt) {
    redirect('/app/create-session?notice=' + encodeURIComponent('End time must be after start time.'));
  }

  const sessionId = createLocalSession({
    groupId,
    createdByUserId: user.id,
    title,
    venueId,
    sessionDate,
    startAt,
    endAt,
    timezone: 'America/New_York',
    sessionType,
    maxPlayers,
    courtsBooked,
    costPerPlayer,
    waitlistMode,
    notes,
  });

  redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('Session created.')}`);
}
