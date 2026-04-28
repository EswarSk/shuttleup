import { Settings } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { SubmitButton } from '@/components/ui/submit-button';
import { internalApiFetch } from '@/lib/api/client';
import type { CurrentUserResponse } from '@/lib/api/types';

import { saveProfileAction } from './actions';

const skillLabels: Record<string, string> = {
  beginner: 'Beginner',
  intermediate: 'Intermediate',
  advanced: 'Advanced',
  competitive: 'Competitive',
};

const field = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-950 outline-none transition-shadow';
const lbl = 'block text-sm font-medium text-slate-700';

export default async function ProfilePage({ searchParams }: { searchParams?: Promise<{ notice?: string; noticeType?: string }> }) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const noticeType = resolvedSearchParams?.noticeType;
  const response = await internalApiFetch('/api/profile/me');

  if (response.status === 401) {
    redirect('/auth/sign-in');
  }

  if (!response.ok) {
    throw new Error('Unable to load profile');
  }

  const { user } = (await response.json()) as CurrentUserResponse;

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell title="Profile">
      <div className="mx-auto max-w-2xl space-y-4 xl:mx-0 xl:max-w-none xl:grid xl:grid-cols-[260px_1fr] xl:gap-6 xl:items-start xl:space-y-0">

        {/* Left: profile card + settings link */}
        <div className="space-y-3">
          {notice ? (
            <div className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 xl:hidden ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
              {notice}
            </div>
          ) : null}

          {/* Hero card */}
          <div className="overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0f172a_0%,#1a2744_60%,#0f766e_100%)] shadow-[0_8px_32px_rgba(15,23,42,0.22)]">
            <div className="px-6 pt-7 pb-6">
              <div className="flex size-14 items-center justify-center rounded-2xl bg-white/15 text-xl font-black text-white ring-2 ring-white/20">
                {initials}
              </div>
              <h2 className="mt-4 text-2xl font-bold tracking-tight text-white">{user.fullName}</h2>
              <div className="mt-2 flex flex-wrap gap-2">
                <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">
                  {skillLabels[user.skillLevel] ?? user.skillLevel}
                </span>
                <span className="rounded-full bg-emerald-400/25 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                  Active player
                </span>
              </div>
            </div>
          </div>

          {/* Settings link */}
          <Link
            href="/app/settings"
            className="flex items-center gap-3 rounded-2xl border border-slate-100 bg-white px-5 py-4 transition hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]"
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-slate-100">
              <Settings className="size-4 text-slate-600" />
            </span>
            <span className="text-sm font-semibold text-slate-950">Account settings &amp; sign out</span>
          </Link>
        </div>

        {/* Right: edit form */}
        <div className="space-y-3">
          {notice ? (
            <div className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 hidden xl:block ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
              {notice}
            </div>
          ) : null}

          <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
            <div className="border-b border-slate-100 px-6 py-4">
              <p className="text-base font-semibold text-slate-950">Edit profile</p>
            </div>
            <form action={saveProfileAction} className="px-6 py-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label className={lbl} htmlFor="fullName">Full name</label>
                  <input id="fullName" name="fullName" defaultValue={user.fullName} className={field} />
                </div>

                <div>
                  <label className={lbl} htmlFor="skillLevel">Skill level</label>
                  <select id="skillLevel" name="skillLevel" defaultValue={user.skillLevel} className={field}>
                    <option value="beginner">Beginner</option>
                    <option value="intermediate">Intermediate</option>
                    <option value="advanced">Advanced</option>
                    <option value="competitive">Competitive</option>
                  </select>
                </div>

                <div className="sm:col-span-2">
                  <label className={lbl} htmlFor="venueAccountName">Venue account name</label>
                  <input
                    id="venueAccountName"
                    name="venueAccountName"
                    defaultValue={user.venueAccountName ?? ''}
                    placeholder="Your name in CourtReserve / Synergy"
                    className={field}
                  />
                  <p className="mt-1.5 text-xs text-slate-400">Used to match your booking at the venue</p>
                </div>

                <div className="sm:col-span-2">
                  <SubmitButton
                    pendingText="Saving…"
                    className="inline-flex h-11 w-full items-center justify-center rounded-xl bg-emerald-500 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400 active:scale-[0.98]"
                  >
                    Save profile
                  </SubmitButton>
                </div>
              </div>
            </form>
          </div>
        </div>

      </div>
    </AppShell>
  );
}
