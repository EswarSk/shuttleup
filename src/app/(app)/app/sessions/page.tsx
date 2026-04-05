import Link from 'next/link';
import { Clock3, MapPin, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { getSessionSummaries } from '@/lib/data/session-list';

function formatDay(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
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

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();
}

export default function SessionsPage() {
  const sessions = getSessionSummaries();

  return (
    <AppShell
      title="Discover"
      subtitle="Find the right session, check who’s in, and join without friction."
    >
      <section className="space-y-4">
        {sessions.map((session) => {
          const spotsLeft = Math.max(0, session.maxPlayers - session.confirmedCount);
          const previewNames = session.confirmedNames.slice(0, 3);

          return (
            <Link
              key={session.id}
              href={`/app/sessions/${session.id}`}
              className="block rounded-[2.2rem] bg-white/82 px-5 py-5 shadow-[0_18px_50px_-36px_rgba(15,23,42,0.25)] ring-1 ring-slate-200/70 transition hover:bg-white/92"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-lg font-semibold text-slate-950">{session.title}</p>
                  <p className="mt-1 text-sm text-slate-500">{formatDay(session.sessionDate, session.timezone)}</p>
                </div>
                <Badge className={spotsLeft > 0 ? 'bg-emerald-50 text-emerald-700 ring-emerald-100' : 'bg-amber-50 text-amber-700 ring-amber-100'}>
                  {spotsLeft > 0 ? `${spotsLeft} spots left` : session.waitlistCount > 0 ? 'Waitlist open' : 'Full'}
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
                <span className="inline-flex items-center gap-2">
                  <Users className="size-4 text-slate-400" />
                  {session.confirmedCount}/{session.maxPlayers} going
                </span>
              </div>

              <div className="mt-5 flex items-center justify-between gap-4">
                <div className="flex -space-x-2">
                  {previewNames.map((name, index) => (
                    <div
                      key={`${session.id}-${name}`}
                      className="flex size-10 items-center justify-center rounded-full border-2 border-white bg-slate-900 text-xs font-semibold text-white"
                      style={{ zIndex: previewNames.length - index }}
                      title={name}
                    >
                      {initials(name)}
                    </div>
                  ))}
                  {session.confirmedCount > previewNames.length ? (
                    <div className="flex size-10 items-center justify-center rounded-full border-2 border-white bg-slate-200 text-xs font-semibold text-slate-700">
                      +{session.confirmedCount - previewNames.length}
                    </div>
                  ) : null}
                </div>

                <p className="text-sm text-slate-500">{session.waitlistCount > 0 ? `${session.waitlistCount} waiting` : 'No waitlist yet'}</p>
              </div>
            </Link>
          );
        })}
      </section>
    </AppShell>
  );
}
