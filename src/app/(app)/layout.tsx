import { redirect } from 'next/navigation';

import { requireCurrentUser } from '@/lib/auth/session';

export default async function AppLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const user = await requireCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  return children;
}
