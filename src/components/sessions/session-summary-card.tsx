import Link from 'next/link';
import { ArrowRight, CalendarDays, Clock3, MapPin, Trophy, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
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
  const capacityPercent = Math.min(100, Math.round((session.confirmedCount / session.maxPlayers) * 100));

  return (
    <Link href={`/app/sessions/${session.id}`} className="block">
      <Card className="h-full border-slate-200/80 bg-white/90 transition duration-200 hover:-translate-y-1 hover:border-emerald-200 hover:shadow-[0_30px_80px_-35px_rgba(16,185,129,0.35)]">
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">{formatSessionDate(session.sessionDate, session.timezone)}</Badge>
                <Badge>{session.waitlistMode === 'offer_then_confirm' ? 'Offer-confirm waitlist' : 'Auto-promote'}</Badge>
              </div>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{session.title}</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Smooth scheduling for balanced badminton play with live roster visibility.
              </p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-right">
              <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Status</p>
              <p className="mt-2 text-sm font-semibold text-slate-950">{session.sessionStatus}</p>
              <p className="mt-1 text-xs text-slate-500">{formatCurrency(session.costPerPlayer)} / player</p>
            </div>
          </div>

          <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Clock3 className="size-4" />
                <span className="text-xs uppercase tracking-[0.2em]">Time</span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">
                {formatSessionTime(session.startAt, session.timezone)} - {formatSessionTime(session.endAt, session.timezone)}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <MapPin className="size-4" />
                <span className="text-xs uppercase tracking-[0.2em]">Venue</span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">{session.venueName ?? 'Venue TBD'}</p>
              <p className="mt-1 text-xs text-slate-500">{session.venueAddress ?? 'Address not set'}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Users className="size-4" />
                <span className="text-xs uppercase tracking-[0.2em]">Players</span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">
                {session.confirmedCount}/{session.maxPlayers} confirmed
              </p>
              <div className="mt-3 h-2 rounded-full bg-slate-200">
                <div className="h-2 rounded-full bg-emerald-500" style={{ width: `${capacityPercent}%` }} />
              </div>
              <p className="mt-2 text-xs text-slate-500">{session.waitlistCount} on waitlist</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
              <div className="flex items-center gap-2 text-slate-500">
                <Trophy className="size-4" />
                <span className="text-xs uppercase tracking-[0.2em]">Capacity</span>
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">{session.courtsBooked} courts booked</p>
              <p className="mt-1 text-xs text-slate-500">Competitive balance ready</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between border-t border-slate-200 pt-5 text-sm">
            <div className="flex items-center gap-2 text-slate-500">
              <CalendarDays className="size-4" />
              View lineup, notes, and player actions
            </div>
            <span className="inline-flex items-center gap-2 font-semibold text-emerald-700">
              Open session
              <ArrowRight className="size-4" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
