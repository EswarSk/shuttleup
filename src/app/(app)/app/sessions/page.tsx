import { Clock3, MapPin, Users } from 'lucide-react';
import Link from 'next/link';

import { AppShell } from '@/components/app-shell/app-shell';
import { SessionListEmptyState } from '@/components/sessions/session-list-empty-state';
import { Badge } from '@/components/ui/badge';
import { internalApiJson } from '@/lib/api/client';
import type { SessionsListResponse } from '@/lib/api/types';

function formatDay(date: Date | string, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'short',
    day: 'numeric',
    timeZone: timezone,
  }).format(new Date(date));
}

function formatTime(date: Date | string, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(new Date(date));
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

const avatarTones = ['bg-[#111827]', 'bg-[#0f766e]', 'bg-[#7c3aed]', 'bg-[#db2777]'];

export default async function SessionsPage({ searchParams }: { searchParams?: Promise<{ notice?: string; noticeType?: string }> }) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const noticeType = resolvedSearchParams?.noticeType;
  const { sessions } = await internalApiJson<SessionsListResponse>('/api/sessions/list');

  return (
    <AppShell title="Discover" subtitle="Find the right session, see the vibe instantly, and join without friction.">
      <section className="space-y-4">
        {notice ? (
          <section className={`rounded-[1.75rem] px-5 py-4 text-sm font-medium ring-1 ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
            {notice}
          </section>
        ) : null}

        {sessions.length === 0 ? (
          <SessionListEmptyState />
        ) : (
          sessions.map((session) => {
            const spotsLeft = Math.max(0, session.maxPlayers - session.confirmedCount);
            const previewNames = session.confirmedNames.slice(0, 4);

            return (
              <Link
                key={session.id}
                href={`/app/sessions/${session.id}`}
                className="block overflow-hidden rounded-[2.25rem] bg-white/86 px-5 py-5 shadow-[0_24px_90px_-48px_rgba(15,23,42,0.34)] ring-1 ring-slate-200/75 transition duration-200 hover:-translate-y-0.5 hover:bg-white/94 sm:px-6 sm:py-6"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xl font-semibold tracking-tight text-slate-950">{session.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDay(session.sessionDate, session.timezone)}</p>
                  </div>
                  <Badge className={spotsLeft > 0 ? 'bg-emerald-50 text-emerald-700 ring-emerald-100' : 'bg-amber-50 text-amber-700 ring-amber-100'}>
                    {spotsLeft > 0 ? `${spotsLeft} spots left` : session.waitlistCount > 0 ? 'Waitlist open' : 'Full'}
                  </Badge>
                </div>

                <div className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-[1.75rem] bg-slate-50/95 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                      <Clock3 className="size-4" />
                      Time
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-950">{formatTime(session.startAt, session.timezone)}</p>
                  </div>
                  <div className="rounded-[1.75rem] bg-slate-50/95 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                      <MapPin className="size-4" />
                      Venue
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-950">{session.venueName ?? 'Venue TBD'}</p>
                  </div>
                  <div className="rounded-[1.75rem] bg-slate-50/95 p-4">
                    <div className="flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-slate-500">
                      <Users className="size-4" />
                      Going
                    </div>
                    <p className="mt-3 text-sm font-semibold text-slate-950">{session.confirmedCount}/{session.maxPlayers} players</p>
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between gap-4">
                  <div className="flex -space-x-2">
                    {previewNames.map((name, index) => (
                      <div
                        key={`${session.id}-${name}`}
                        className={`flex size-11 items-center justify-center rounded-full border-2 border-white text-xs font-semibold text-white ${avatarTones[index % avatarTones.length]}`}
                        title={name}
                        style={{ zIndex: previewNames.length - index }}
                      >
                        {initials(name)}
                      </div>
                    ))}
                    {session.confirmedCount > previewNames.length ? (
                      <div className="flex size-11 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-xs font-semibold text-slate-700">
                        +{session.confirmedCount - previewNames.length}
                      </div>
                    ) : null}
                  </div>

                  <p className="text-sm text-slate-500">{session.waitlistCount > 0 ? `${session.waitlistCount} on waitlist` : 'No waitlist'}</p>
                </div>
              </Link>
            );
          })
        )}
      </section>
    </AppShell>
  );
}
