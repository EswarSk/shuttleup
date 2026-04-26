import { Settings } from 'lucide-react';
import Link from 'next/link';
import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { SubmitButton } from '@/components/ui/submit-button';
import { internalApiFetch } from '@/lib/api/client';
import type { CurrentUserResponse } from '@/lib/api/types';

import { saveProfileAction } from './actions';

function buildProfileChips(skillLevel: string) {
  return ['Ready for discovery', skillLevel.charAt(0).toUpperCase() + skillLevel.slice(1), 'Indoor sessions'];
}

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

  const profileChips = buildProfileChips(user.skillLevel);

  return (
    <AppShell title="Profile" subtitle="Keep your player card current so the right sessions feel easy to spot.">
      <section className="space-y-5">
        {notice ? (
          <section className={`rounded-[1.75rem] px-5 py-4 text-sm font-medium ring-1 ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
            {notice}
          </section>
        ) : null}

        <section className="rounded-[2.25rem] bg-white/82 px-6 py-7 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.22)] sm:px-8">
          <div className="flex items-start gap-4">
            <div className="flex size-18 items-center justify-center rounded-full bg-slate-950 text-2xl font-semibold text-white">{initials}</div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{user.fullName}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                Your player card shapes how ShuttleUp presents sessions that fit your level and routine.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {profileChips.map((item) => (
                  <Badge key={item} className="bg-emerald-50 text-emerald-700 ring-emerald-100">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2.25rem] bg-white/78 px-5 py-5 ring-1 ring-slate-200/70">
          <h3 className="text-lg font-semibold text-slate-950">Edit profile</h3>
          <form action={saveProfileAction} className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700" htmlFor="fullName">
                Full name
              </label>
              <input id="fullName" name="fullName" defaultValue={user.fullName} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700" htmlFor="skillLevel">
                Skill level
              </label>
              <select id="skillLevel" name="skillLevel" defaultValue={user.skillLevel} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="competitive">Competitive</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-sm font-medium text-slate-700" htmlFor="venueAccountName">
                Venue account name
              </label>
              <input
                id="venueAccountName"
                name="venueAccountName"
                defaultValue={user.venueAccountName ?? ''}
                placeholder="e.g. John Smith"
                className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none"
              />
              <p className="mt-1.5 px-1 text-xs text-slate-500">Your name as it appears in CourtReserve / Synergy</p>
            </div>

            <div className="md:col-span-2">
              <SubmitButton
                pendingText="Saving…"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(16,185,129,0.85)] transition hover:bg-emerald-400"
              >
                Save profile
              </SubmitButton>
            </div>
          </form>
        </section>

        <Link
          href="/app/settings"
          className="flex items-center gap-3 rounded-[1.75rem] bg-white/80 px-5 py-4 text-sm font-medium text-slate-700 ring-1 ring-slate-200/70 transition hover:bg-white hover:text-slate-950"
        >
          <span className="flex size-8 items-center justify-center rounded-full bg-slate-100">
            <Settings className="size-4 text-slate-600" />
          </span>
          Account settings &amp; sign out
        </Link>
      </section>
    </AppShell>
  );
}
