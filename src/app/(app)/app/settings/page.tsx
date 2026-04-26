import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { requireCurrentUser } from '@/lib/auth/session';

import { signOutAction } from './actions';

export default async function SettingsPage() {
  const user = await requireCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  return (
    <AppShell title="Settings" subtitle="Manage your account and preferences.">
      <section className="space-y-5">
        {/* Account section */}
        <section className="rounded-[2.25rem] bg-white/84 px-5 py-5 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.22)]">
          <h2 className="text-base font-semibold text-slate-950">Account</h2>
          <div className="mt-4 space-y-3">
            <div className="rounded-[1.25rem] bg-slate-50 px-4 py-3">
              <p className="text-sm font-semibold text-slate-950">{user.fullName}</p>
              {user.email && <p className="mt-0.5 text-xs text-slate-500">{user.email}</p>}
            </div>
            <Link
              href="/app/profile"
              className="flex items-center justify-between rounded-[1.25rem] bg-slate-50 px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-100"
            >
              Edit profile
              <span className="text-slate-400">›</span>
            </Link>
          </div>
        </section>

        {/* Sign out section */}
        <section className="rounded-[2.25rem] bg-white/84 px-5 py-5 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.22)]">
          <h2 className="text-base font-semibold text-slate-950">Session</h2>
          <div className="mt-4">
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-rose-50 text-sm font-semibold text-rose-700 ring-1 ring-rose-100 transition hover:bg-rose-100"
              >
                Sign out
              </button>
            </form>
          </div>
        </section>

        {/* About section */}
        <section className="rounded-[2.25rem] bg-white/84 px-5 py-5 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.22)]">
          <h2 className="text-base font-semibold text-slate-950">About</h2>
          <p className="mt-3 text-sm text-slate-500">ShuttleUp v1.0 · Less coordination. More badminton.</p>
        </section>
      </section>
    </AppShell>
  );
}
