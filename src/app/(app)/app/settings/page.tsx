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
    <AppShell title="Settings">
      <div className="mx-auto max-w-xl space-y-3">

        {/* Account */}
        <div className="overflow-hidden rounded-2xl bg-white border border-slate-100">
          <div className="px-5 py-4">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-400">Account</p>
            <p className="mt-3 text-base font-bold text-slate-950">{user.fullName}</p>
            {user.email && <p className="mt-0.5 text-sm text-slate-500">{user.email}</p>}
          </div>
          <div className="h-px bg-slate-100" />
          <Link
            href="/app/profile"
            className="flex items-center justify-between px-5 py-3.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Edit profile
            <span className="text-slate-300">›</span>
          </Link>
        </div>

        {/* Sign out */}
        <div className="overflow-hidden rounded-2xl bg-white border border-slate-100">
          <div className="p-5">
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-rose-50 text-sm font-semibold text-rose-700 ring-1 ring-rose-100 transition hover:bg-rose-100"
              >
                Sign out
              </button>
            </form>
          </div>
        </div>

        {/* About */}
        <p className="px-1 text-center text-xs text-slate-400">ShuttleUp v1.0 · Less coordination. More badminton.</p>

      </div>
    </AppShell>
  );
}
