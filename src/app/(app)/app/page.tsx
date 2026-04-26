import { ChevronRight, Clock3, MapPin, Sparkles, Users } from 'lucide-react';
import Link from 'next/link';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { internalApiJson } from '@/lib/api/client';
import type { SessionsListResponse } from '@/lib/api/types';

function formatDay(date: Date | string, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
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

function getHomeTitle(nextSession: SessionsListResponse['sessions'][number] | null) {
  if (!nextSession) {
    return 'Your next run';
  }

  return `Up next · ${formatDay(nextSession.sessionDate, nextSession.timezone)}`;
}

const avatarTones = ['bg-[#111827]', 'bg-[#0f766e]', 'bg-[#7c3aed]', 'bg-[#db2777]'];

export default async function AppHomePage() {
  const { sessions } = await internalApiJson<SessionsListResponse>('/api/sessions/list');
  const nextSession = sessions[0] ?? null;

  return (
    <AppShell title={getHomeTitle(nextSession)} subtitle="See what is coming up, who is in, and where your next badminton run is happening.">
      <section className="space-y-6">
        {nextSession ? (
          <section className="overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_36%,#0f766e_100%)] px-6 py-7 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.85)] sm:px-8 sm:py-9">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/12 text-white ring-white/10">Up next</Badge>
              <Badge className="bg-white/12 text-white ring-white/10">{formatDay(nextSession.sessionDate, nextSession.timezone)}</Badge>
            </div>

            <h2 className="mt-5 max-w-2xl text-[2.2rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[3.4rem]">
              {nextSession.title}
            </h2>

            <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-200">
              <span className="inline-flex items-center gap-2">
                <Clock3 className="size-4" />
                {formatTime(nextSession.startAt, nextSession.timezone)}
              </span>
              <span className="inline-flex items-center gap-2">
                <MapPin className="size-4" />
                {nextSession.venueName ?? 'Venue TBD'}
              </span>
              <span className="inline-flex items-center gap-2">
                <Users className="size-4" />
                {Math.max(0, nextSession.maxPlayers - nextSession.confirmedCount)} spots left
              </span>
            </div>

            <div className="mt-7 flex flex-wrap gap-3">
              <Button asChild variant="secondary" size="lg">
                <Link href={`/app/sessions/${nextSession.id}`}>Open session</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-white/10 text-white ring-white/10 hover:bg-white/16">
                <Link href="/app/sessions">All sessions</Link>
              </Button>
            </div>
          </section>
        ) : null}

        <section className="grid gap-4 md:grid-cols-[1.1fr_0.9fr]">
          <section className="rounded-[2.25rem] bg-white/84 p-5 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-sm font-semibold text-slate-950">Coming up</p>
                <p className="mt-1 text-sm text-slate-500">Sessions worth joining next</p>
              </div>
              <Link href="/app/sessions" className="inline-flex items-center gap-1 text-sm font-medium text-slate-700">
                View all
                <ChevronRight className="size-4" />
              </Link>
            </div>

            <div className="mt-5 space-y-3">
              {sessions.slice(0, 3).map((session) => (
                <Link
                  key={session.id}
                  href={`/app/sessions/${session.id}`}
                  className="block rounded-[1.75rem] bg-slate-50/95 px-5 py-5 transition hover:bg-white"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[15px] font-semibold text-slate-950">{session.title}</p>
                      <p className="mt-1 text-sm text-slate-500">{formatDay(session.sessionDate, session.timezone)}</p>
                    </div>
                    <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">
                      {Math.max(0, session.maxPlayers - session.confirmedCount)} left
                    </Badge>
                  </div>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-600">
                    <span className="inline-flex items-center gap-2">
                      <Clock3 className="size-4 text-slate-400" />
                      {formatTime(session.startAt, session.timezone)}
                    </span>
                    <span className="inline-flex items-center gap-2">
                      <MapPin className="size-4 text-slate-400" />
                      {session.venueName ?? 'Venue TBD'}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="space-y-4">
            <div className="rounded-[2.25rem] bg-white/84 p-5 ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-6">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
                <Sparkles className="size-4 text-emerald-600" />
                This week
              </div>
              <div className="mt-4 grid grid-cols-2 gap-3">
                <div className="rounded-[1.75rem] bg-slate-50/95 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Sessions</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">{sessions.length}</p>
                </div>
                <div className="rounded-[1.75rem] bg-slate-50/95 p-4">
                  <p className="text-xs uppercase tracking-[0.18em] text-slate-500">Waiting</p>
                  <p className="mt-2 text-3xl font-semibold tracking-tight text-slate-950">
                    {sessions.reduce((sum, session) => sum + session.waitlistCount, 0)}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-[2.25rem] bg-white/84 p-5 ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-6">
              <p className="text-sm font-semibold text-slate-950">People already going</p>
              <div className="mt-4 flex -space-x-2">
                {Array.from(new Set(sessions.flatMap((session) => session.confirmedNames)))
                  .slice(0, 5)
                  .map((name, index) => (
                    <div
                      key={`${name}-${index}`}
                      className={`flex size-12 items-center justify-center rounded-full border-2 border-white text-sm font-semibold text-white ${avatarTones[index % avatarTones.length]}`}
                      title={name}
                    >
                      {initials(name)}
                    </div>
                  ))}
              </div>
              <p className="mt-4 text-sm leading-7 text-slate-600">A quick read on the players already committed to upcoming runs.</p>
            </div>
          </section>
        </section>
      </section>
    </AppShell>
  );
}
