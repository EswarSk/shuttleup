import { Clock3, MapPin } from 'lucide-react';
import Link from 'next/link';

import { AppShell } from '@/components/app-shell/app-shell';
import { SessionListEmptyState } from '@/components/sessions/session-list-empty-state';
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
  return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
}

const avatarPalette = ['bg-[#0f766e]', 'bg-[#7c3aed]', 'bg-[#db2777]', 'bg-[#1d4ed8]', 'bg-[#b45309]', 'bg-[#0369a1]'];

function avatarColor(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h);
  return avatarPalette[Math.abs(h) % avatarPalette.length];
}

const cardGradients = [
  'bg-[linear-gradient(135deg,#0f172a_0%,#0f766e_100%)]',
  'bg-[linear-gradient(135deg,#1e1b4b_0%,#4f46e5_100%)]',
  'bg-[linear-gradient(135deg,#1a1a2e_0%,#7c3aed_100%)]',
  'bg-[linear-gradient(135deg,#0f172a_0%,#0369a1_100%)]',
  'bg-[linear-gradient(135deg,#1a0a1e_0%,#be185d_100%)]',
  'bg-[linear-gradient(135deg,#111827_0%,#b45309_100%)]',
];

function cardGradient(id: string) {
  let h = 0;
  for (let i = 0; i < id.length; i++) h = id.charCodeAt(i) + ((h << 5) - h);
  return cardGradients[Math.abs(h) % cardGradients.length];
}

export default async function SessionsPage({
  searchParams,
}: {
  searchParams?: Promise<{ notice?: string; noticeType?: string }>;
}) {
  const resolved = searchParams ? await searchParams : undefined;
  const notice = resolved?.notice;
  const noticeType = resolved?.noticeType;
  const { sessions } = await internalApiJson<SessionsListResponse>('/api/sessions/list');

  return (
    <AppShell title="Discover" subtitle="Find your next session.">
      <div className="space-y-4">
        {notice && (
          <div className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 ${
            noticeType === 'error'
              ? 'bg-rose-50 text-rose-900 ring-rose-100'
              : 'bg-emerald-50 text-emerald-900 ring-emerald-100'
          }`}>
            {notice}
          </div>
        )}

        {sessions.length === 0 ? (
          <SessionListEmptyState />
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-2 2xl:grid-cols-3">
            {sessions.map((session) => {
              const spotsLeft = Math.max(0, session.maxPlayers - session.confirmedCount);
              const fillRatio = session.confirmedCount / session.maxPlayers;
              const isFull = spotsLeft === 0;
              const isCritical = !isFull && fillRatio >= 0.85;
              const previewNames = session.confirmedNames.slice(0, 5);

              const spotColor = isFull
                ? 'bg-amber-400/25 text-amber-200'
                : isCritical
                  ? 'bg-rose-400/25 text-rose-200'
                  : 'bg-emerald-400/25 text-emerald-200';

              const barColor = isFull ? 'bg-amber-400' : isCritical ? 'bg-rose-400' : 'bg-emerald-400';

              return (
                <Link
                  key={session.id}
                  href={`/app/sessions/${session.id}`}
                  className="group overflow-hidden rounded-2xl bg-white shadow-[0_2px_8px_rgba(0,0,0,0.08)] transition-all duration-200 hover:shadow-[0_8px_28px_rgba(0,0,0,0.14)] hover:-translate-y-0.5 active:scale-[0.99]"
                >
                  {/* Gradient cover */}
                  <div className={`relative h-24 ${cardGradient(session.id)}`}>
                    <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 px-4 pb-3">
                      <span className="text-[11px] font-semibold text-white/70">
                        {formatDay(session.sessionDate, session.timezone)}
                      </span>
                      <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${spotColor}`}>
                        {isFull
                          ? session.waitlistCount > 0 ? 'Waitlist' : 'Full'
                          : `${spotsLeft} left`}
                      </span>
                    </div>
                  </div>

                  {/* Card body */}
                  <div className="p-4">
                    <p className="text-[1rem] font-bold leading-snug text-slate-950 group-hover:text-emerald-700 transition-colors">
                      {session.title}
                    </p>

                    <div className="mt-2 flex flex-wrap gap-x-3 gap-y-0.5 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Clock3 className="size-3 text-slate-400" />
                        {formatTime(session.startAt, session.timezone)}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="size-3 text-slate-400" />
                        {session.venueName ?? 'Venue TBD'}
                      </span>
                      {session.costPerPlayer > 0 && (
                        <span className="font-semibold text-slate-700">${session.costPerPlayer}</span>
                      )}
                    </div>

                    {/* Capacity bar */}
                    <div className="mt-3.5">
                      <div className="h-1 w-full overflow-hidden rounded-full bg-slate-100">
                        <div
                          className={`h-full rounded-full ${barColor} transition-all`}
                          style={{ width: `${Math.min(100, fillRatio * 100)}%` }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] tabular-nums text-slate-400">
                        {session.confirmedCount}/{session.maxPlayers} confirmed
                        {session.waitlistCount > 0 && (
                          <span className="text-amber-600"> · {session.waitlistCount} waitlisted</span>
                        )}
                      </p>
                    </div>

                    {/* Attendee avatars */}
                    <div className="mt-3.5 flex items-center justify-between">
                      <div className="flex -space-x-1.5">
                        {previewNames.map((name) => (
                          <div
                            key={name}
                            title={name}
                            className={`flex size-6 items-center justify-center rounded-full border-2 border-white text-[8px] font-bold text-white ${avatarColor(name)}`}
                          >
                            {initials(name)}
                          </div>
                        ))}
                        {session.confirmedCount > previewNames.length && (
                          <div className="flex size-6 items-center justify-center rounded-full border-2 border-white bg-slate-100 text-[8px] font-bold text-slate-600">
                            +{session.confirmedCount - previewNames.length}
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </AppShell>
  );
}
