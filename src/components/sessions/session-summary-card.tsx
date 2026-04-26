import { ArrowRight, Clock3, MapPin, Users } from 'lucide-react';
import Link from 'next/link';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { SessionSummary } from '@/lib/data/session-list';

function formatSessionDate(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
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
  const spotsLeft = Math.max(0, session.maxPlayers - session.confirmedCount);
  const isSoldOut = spotsLeft === 0;

  return (
    <Link href={`/app/sessions/${session.id}`} className="block">
      <Card className="overflow-hidden bg-white/78 ring-1 ring-slate-200/70 transition duration-200 hover:-translate-y-0.5 hover:bg-white/88 hover:shadow-[0_28px_80px_-40px_rgba(15,23,42,0.28)]">
        <CardContent className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <div>
              <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">{formatSessionDate(session.sessionDate, session.timezone)}</Badge>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">{session.title}</h2>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                {session.notes ?? 'Tap in for lineup, venue details, and RSVP state.'}
              </p>
            </div>
            <Badge className={isSoldOut ? 'bg-amber-50 text-amber-700 ring-amber-100' : 'bg-emerald-50 text-emerald-700 ring-emerald-100'}>
              {isSoldOut ? `${session.waitlistCount > 0 ? 'Waitlist open' : 'Full'}` : `${spotsLeft} spots left`}
            </Badge>
          </div>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.25rem] bg-slate-50/90 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                <Clock3 className="size-4" />
                Time
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">
                {formatSessionTime(session.startAt, session.timezone)} – {formatSessionTime(session.endAt, session.timezone)}
              </p>
            </div>
            <div className="rounded-[1.25rem] bg-slate-50/90 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                <MapPin className="size-4" />
                Venue
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">{session.venueName ?? 'Venue TBD'}</p>
              <p className="mt-1 text-xs text-slate-500">{session.venueAddress ?? 'Address not set'}</p>
            </div>
            <div className="rounded-[1.25rem] bg-slate-50/90 p-4">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-500">
                <Users className="size-4" />
                Roster
              </div>
              <p className="mt-3 text-sm font-semibold text-slate-950">{session.confirmedCount}/{session.maxPlayers} players in</p>
              <p className="mt-1 text-xs text-slate-500">{session.waitlistCount} waiting · {formatCurrency(session.costPerPlayer)}</p>
            </div>
          </div>

          <div className="mt-6 flex items-center justify-between pt-2 text-sm">
            <div className="text-slate-500">{session.waitlistMode === 'offer_then_confirm' ? 'Offer-confirm waitlist' : 'Auto-promote waitlist'}</div>
            <span className="inline-flex items-center gap-2 font-semibold text-slate-950">
              Open
              <ArrowRight className="size-4 text-emerald-600" />
            </span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
