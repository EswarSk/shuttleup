'use server';

import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { updateLocalProfile } from '@/lib/dev/local-app-store';

export async function saveProfileAction(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  const fullName = String(formData.get('fullName') || user.fullName).trim();
  const skillLevel = String(formData.get('skillLevel') || user.skillLevel) as
    | 'beginner'
    | 'intermediate'
    | 'advanced'
    | 'competitive';

  if (!fullName) {
    redirect('/app/profile?notice=' + encodeURIComponent('Full name cannot be empty.'));
  }

  updateLocalProfile({
    userId: user.id,
    fullName,
    skillLevel,
  });

  redirect('/app/profile?notice=' + encodeURIComponent('Profile updated.'));
}
