import { ArrowRight, Clock3, MapPin, Plus } from 'lucide-react';
import Link from 'next/link';

import { AppShell } from '@/components/app-shell/app-shell';
import { internalApiJson } from '@/lib/api/client';
import type { SessionsListResponse } from '@/lib/api/types';

function formatDay(date: Date | string, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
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

function calendarDay(date: Date | string, timezone: string) {
  const d = new Date(date);
  return {
    day: new Intl.DateTimeFormat('en-US', { weekday: 'short', timeZone: timezone }).format(d),
    num: new Intl.DateTimeFormat('en-US', { day: 'numeric', timeZone: timezone }).format(d),
  };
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

export default async function AppHomePage() {
  const { sessions } = await internalApiJson<SessionsListResponse>('/api/sessions/list');
  const nextSession = sessions[0] ?? null;
  const upcomingRest = sessions.slice(1, 5);
  const uniquePlayers = Array.from(new Set(sessions.flatMap((s) => s.confirmedNames)));

  return (
    <AppShell title="Home">
      {/* Two-column on desktop: hero left, upcoming + players right */}
      <div className="space-y-6 xl:grid xl:grid-cols-[1fr_340px] xl:gap-6 xl:space-y-0 xl:items-start">

        {/* Left column */}
        <div className="space-y-6">

          {/* Hero — next session */}
          {nextSession ? (
            <div className="overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0f172a_0%,#1a2744_60%,#0f766e_100%)] shadow-[0_8px_32px_rgba(15,23,42,0.22)]">
              <div className="px-6 pt-6 pb-5 sm:px-7">
                <div className="flex items-start justify-between gap-3">
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-emerald-400">Up next</p>
                  <span className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                    nextSession.confirmedCount >= nextSession.maxPlayers
                      ? 'bg-amber-400/20 text-amber-300'
                      : 'bg-emerald-400/20 text-emerald-300'
                  }`}>
                    {nextSession.confirmedCount >= nextSession.maxPlayers
                      ? 'Full'
                      : `${nextSession.maxPlayers - nextSession.confirmedCount} spots left`}
                  </span>
                </div>

                <h2 className="mt-2 text-2xl font-bold leading-tight tracking-tight text-white sm:text-3xl">
                  {nextSession.title}
                </h2>

                <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-slate-300">
                  <span className="inline-flex items-center gap-1.5">
                    <Clock3 className="size-3.5 shrink-0 text-slate-400" />
                    {formatDay(nextSession.sessionDate, nextSession.timezone)} · {formatTime(nextSession.startAt, nextSession.timezone)}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="size-3.5 shrink-0 text-slate-400" />
                    {nextSession.venueName ?? 'TBD'}
                  </span>
                </div>

                <div className="mt-5 flex items-center gap-3">
                  <div className="flex -space-x-2">
                    {nextSession.confirmedNames.slice(0, 5).map((name, i) => (
                      <div
                        key={`${name}-${i}`}
                        title={name}
                        className={`flex size-7 items-center justify-center rounded-full border-2 border-[#0f172a] text-[9px] font-bold text-white ${avatarColor(name)}`}
                      >
                        {initials(name)}
                      </div>
                    ))}
                  </div>
                  <span className="text-sm text-slate-300">
                    <span className="font-bold text-white">{nextSession.confirmedCount}</span>
                    <span className="text-slate-400"> / {nextSession.maxPlayers} going</span>
                  </span>
                </div>

                <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-emerald-400 transition-all"
                    style={{ width: `${Math.min(100, (nextSession.confirmedCount / nextSession.maxPlayers) * 100)}%` }}
                  />
                </div>
              </div>

              <div className="flex gap-2 px-6 pb-5 sm:px-7">
                <Link
                  href={`/app/sessions/${nextSession.id}`}
                  className="rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(16,185,129,0.35)] transition hover:bg-emerald-400 active:scale-[0.98]"
                >
                  Open session
                </Link>
                <Link
                  href="/app/sessions"
                  className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white/50 transition hover:bg-white/10 hover:text-white"
                >
                  All sessions
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-100 bg-white py-14">
              <p className="text-sm font-medium text-slate-400">No sessions scheduled yet</p>
              <Link
                href="/app/create-session"
                className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-emerald-500 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_4px_14px_rgba(16,185,129,0.4)] transition hover:bg-emerald-400"
              >
                <Plus className="size-4" />
                Create a session
              </Link>
            </div>
          )}
        </div>

        {/* Right column: upcoming + who's playing */}
        <div className="space-y-5">

          {upcomingRest.length > 0 && (
            <div>
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-semibold text-slate-700">Also coming up</p>
                <Link href="/app/sessions" className="inline-flex items-center gap-1 text-xs font-semibold text-slate-400 transition hover:text-slate-700">
                  View all <ArrowRight className="size-3" />
                </Link>
              </div>
              <div className="divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-100 bg-white">
                {upcomingRest.map((session) => {
                  const spotsLeft = Math.max(0, session.maxPlayers - session.confirmedCount);
                  const isFull = spotsLeft === 0;
                  const cal = calendarDay(session.sessionDate, session.timezone);

                  return (
                    <Link
                      key={session.id}
                      href={`/app/sessions/${session.id}`}
                      className="flex items-center gap-4 px-4 py-3.5 transition hover:bg-slate-50 active:bg-slate-100"
                    >
                      <div className="w-9 shrink-0 text-center">
                        <p className="text-[10px] font-semibold uppercase tracking-wide text-slate-400">{cal.day}</p>
                        <p className="text-xl font-black tabular-nums leading-tight text-slate-950">{cal.num}</p>
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-slate-950">{session.title}</p>
                        <p className="mt-0.5 text-xs tabular-nums text-slate-400">
                          {session.confirmedCount}/{session.maxPlayers} confirmed
                        </p>
                      </div>

                      <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-bold ${
                        isFull ? 'bg-amber-50 text-amber-600' : 'bg-emerald-50 text-emerald-700'
                      }`}>
                        {isFull ? 'Full' : `${spotsLeft} left`}
                      </span>
                    </Link>
                  );
                })}
              </div>
            </div>
          )}

          {uniquePlayers.length > 0 && (
            <div>
              <p className="mb-3 text-sm font-semibold text-slate-700">Who&apos;s playing</p>
              <div className="flex items-center gap-3">
                <div className="flex -space-x-2">
                  {uniquePlayers.slice(0, 9).map((name, idx) => (
                    <div
                      key={`${name}-${idx}`}
                      title={name}
                      className={`flex size-8 items-center justify-center rounded-full border-2 border-slate-50 text-[10px] font-bold text-white ${avatarColor(name)}`}
                    >
                      {initials(name)}
                    </div>
                  ))}
                  {uniquePlayers.length > 9 && (
                    <div className="flex size-8 items-center justify-center rounded-full border-2 border-slate-50 bg-slate-200 text-[10px] font-semibold text-slate-600">
                      +{uniquePlayers.length - 9}
                    </div>
                  )}
                </div>
                <span className="text-sm text-slate-500">
                  <span className="font-semibold text-slate-800">{uniquePlayers.length}</span> players across all sessions
                </span>
              </div>
            </div>
          )}

        </div>
      </div>
    </AppShell>
  );
}
