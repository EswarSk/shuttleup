'use server';

import { redirect } from 'next/navigation';

import { getCurrentUser } from '@/lib/auth/session';
import { updateLocalProfile } from '@/lib/dev/local-app-store';

export async function saveProfileAction(formData: FormData) {
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  const fullName = String(formData.get('fullName') || user.fullName);
  const skillLevel = String(formData.get('skillLevel') || user.skillLevel) as
    | 'beginner'
    | 'intermediate'
    | 'advanced'
    | 'competitive';

  updateLocalProfile({
    userId: user.id,
    fullName,
    skillLevel,
  });

  redirect('/app/profile');
}
