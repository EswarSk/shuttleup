import Link from 'next/link';

import type { SessionSummary } from '@/lib/data/session-list';

function formatSessionDate(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    timeZone: timezone,
  }).format(date);
}

function formatSessionTime(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    hour: 'numeric',
    minute: '2-digit',
    timeZone: timezone,
  }).format(date);
}

function formatCurrency(amount: number) {
  return amount === 0 ? 'Free' : `$${amount.toFixed(0)}`;
}

export function SessionSummaryCard({ session }: { session: SessionSummary }) {
  return (
    <Link
      href={`/app/sessions/${session.id}`}
      className="block rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
            {formatSessionDate(session.sessionDate, session.timezone)}
          </p>
          <h2 className="mt-2 text-xl font-semibold tracking-tight text-slate-950">{session.title}</h2>
        </div>
        <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
          {session.waitlistMode === 'offer_then_confirm' ? 'Waitlist offer mode' : 'Auto-promote'}
        </span>
      </div>

      <div className="mt-5 grid gap-4 text-sm text-slate-600 md:grid-cols-3">
        <div>
          <p className="font-medium text-slate-950">Time</p>
          <p className="mt-1">
            {formatSessionTime(session.startAt, session.timezone)} - {formatSessionTime(session.endAt, session.timezone)}
          </p>
        </div>
        <div>
          <p className="font-medium text-slate-950">Venue</p>
          <p className="mt-1">{session.venueName ?? 'Venue TBD'}</p>
          <p className="mt-1 text-xs text-slate-500">{session.venueAddress ?? 'Address not set'}</p>
        </div>
        <div>
          <p className="font-medium text-slate-950">Fill</p>
          <p className="mt-1">
            {session.confirmedCount}/{session.maxPlayers} confirmed
          </p>
          <p className="mt-1 text-xs text-slate-500">{session.waitlistCount} waitlisted</p>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap gap-3 text-xs text-slate-500">
        <span className="rounded-full border border-slate-200 px-3 py-1">{session.courtsBooked} courts</span>
        <span className="rounded-full border border-slate-200 px-3 py-1">{formatCurrency(session.costPerPlayer)} / player</span>
        <span className="rounded-full border border-slate-200 px-3 py-1">{session.sessionStatus}</span>
      </div>
    </Link>
  );
}
