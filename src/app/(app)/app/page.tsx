import Link from 'next/link';
import { ChevronRight, Clock3, MapPin, Sparkles, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { getSessionSummaries } from '@/lib/data/session-list';

function formatDay(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: timezone,
  }).format(date);
}

function formatTime(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(date);
}

export default function AppHomePage() {
  const sessions = getSessionSummaries();
  const nextSession = sessions[0] ?? null;

  return (
    <AppShell
      title="Good evening"
      subtitle="Pick a run, see who’s going, and be done in a few taps."
    >
      <section className="space-y-6">
        {nextSession ? (
          <section className="overflow-hidden rounded-[2.5rem] bg-[linear-gradient(135deg,#111827_0%,#1f2937_50%,#0f766e_100%)] px-6 py-7 text-white shadow-[0_32px_100px_-44px_rgba(15,23,42,0.68)] sm:px-8 sm:py-8">
            <div className="flex flex-wrap items-center gap-2">
              <Badge className="bg-white/12 text-white ring-white/10">Up next</Badge>
              <Badge className="bg-white/12 text-white ring-white/10">{formatDay(nextSession.sessionDate, nextSession.timezone)}</Badge>
            </div>

            <h2 className="mt-4 text-3xl font-semibold tracking-tight sm:text-4xl">{nextSession.title}</h2>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200">
              {nextSession.venueName ?? 'Venue TBD'} · {formatTime(nextSession.startAt, nextSession.timezone)} ·{' '}
              {Math.max(0, nextSession.maxPlayers - nextSession.confirmedCount)} spots left
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="secondary" size="lg">
                <Link href={`/app/sessions/${nextSession.id}`}>Open session</Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="bg-white/10 text-white ring-white/10 hover:bg-white/16">
                <Link href="/app/sessions">See all sessions</Link>
              </Button>
            </div>
          </section>
        ) : null}

        <section className="grid gap-3 sm:grid-cols-3">
          <div className="rounded-[1.75rem] bg-white/78 px-5 py-5 ring-1 ring-slate-200/70 backdrop-blur">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Clock3 className="size-4 text-emerald-600" />
              This week
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{sessions.length} sessions</p>
          </div>
          <div className="rounded-[1.75rem] bg-white/78 px-5 py-5 ring-1 ring-slate-200/70 backdrop-blur">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Users className="size-4 text-emerald-600" />
              People in
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{sessions.reduce((sum, session) => sum + session.confirmedCount, 0)}</p>
          </div>
          <div className="rounded-[1.75rem] bg-white/78 px-5 py-5 ring-1 ring-slate-200/70 backdrop-blur">
            <div className="flex items-center gap-2 text-sm font-medium text-slate-600">
              <Sparkles className="size-4 text-emerald-600" />
              Waitlist
            </div>
            <p className="mt-3 text-2xl font-semibold text-slate-950">{sessions.reduce((sum, session) => sum + session.waitlistCount, 0)}</p>
          </div>
        </section>

        <section className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-lg font-semibold text-slate-950">Coming up</h3>
            <Link href="/app/sessions" className="inline-flex items-center gap-1 text-sm font-medium text-emerald-700">
              View all
              <ChevronRight className="size-4" />
            </Link>
          </div>

          <div className="space-y-3">
            {sessions.slice(0, 3).map((session) => (
              <Link
                key={session.id}
                href={`/app/sessions/${session.id}`}
                className="block rounded-[2rem] bg-white/80 px-5 py-5 ring-1 ring-slate-200/70 transition hover:bg-white/92"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-sm font-semibold text-slate-950">{session.title}</p>
                    <p className="mt-1 text-sm text-slate-500">{formatDay(session.sessionDate, session.timezone)}</p>
                  </div>
                  <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">
                    {Math.max(0, session.maxPlayers - session.confirmedCount)} spots left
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
      </section>
    </AppShell>
  );
}
