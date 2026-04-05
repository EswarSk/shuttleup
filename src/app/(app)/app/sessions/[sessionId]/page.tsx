import { notFound } from 'next/navigation';
import { Clock3, MapPin, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { DemoUserSwitcher } from '@/components/sessions/demo-user-switcher';
import { PromotionPendingNotice } from '@/components/sessions/promotion-pending-notice';
import { SessionActionPanel } from '@/components/sessions/session-action-panel';
import { SessionParticipantList } from '@/components/sessions/session-participant-list';
import { Badge } from '@/components/ui/badge';
import { getSessionDetail } from '@/lib/data/session-detail';
import { getCurrentDemoUserId, getDemoUserOptions } from '@/lib/dev/current-user';

function formatDate(date: Date, timezone: string) {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'long',
    month: 'long',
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

function formatCurrency(amount: number) {
  return amount === 0 ? 'Free' : `$${amount.toFixed(0)}`;
}

export default async function SessionDetailPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const currentUserId = await getCurrentDemoUserId();
  const demoUsers = getDemoUserOptions();
  const session = getSessionDetail(sessionId);

  if (!session) {
    notFound();
  }

  const spotsLeft = Math.max(0, session.maxPlayers - session.confirmed.length);

  return (
    <AppShell
      title={session.title}
      subtitle="Everything you need to decide quickly: time, place, lineup, and whether there’s room."
    >
      <section className="space-y-5">
        <section className="overflow-hidden rounded-[2.6rem] bg-[linear-gradient(135deg,#111827_0%,#1f2937_42%,#0f766e_100%)] px-6 py-7 text-white shadow-[0_32px_100px_-44px_rgba(15,23,42,0.68)] sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/12 text-white ring-white/10">{formatDate(session.sessionDate, session.timezone)}</Badge>
            <Badge className="bg-white/12 text-white ring-white/10">
              {spotsLeft > 0 ? `${spotsLeft} spots left` : `${session.waitlisted.length > 0 ? 'Waitlist open' : 'Full'}`}
            </Badge>
          </div>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{session.title}</h2>

          <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-200">
            <span className="inline-flex items-center gap-2">
              <Clock3 className="size-4" />
              {formatTime(session.startAt, session.timezone)} – {formatTime(session.endAt, session.timezone)}
            </span>
            <span className="inline-flex items-center gap-2">
              <MapPin className="size-4" />
              {session.venueName ?? 'Venue TBD'}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="size-4" />
              {session.confirmed.length}/{session.maxPlayers} going · {formatCurrency(session.costPerPlayer)}
            </span>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-200">{session.notes ?? 'Open the session, check the lineup, and join if it fits.'}</p>

          <div className="mt-6 rounded-[2rem] bg-white/10 p-3 backdrop-blur-xl">
            <SessionActionPanel
              session={session}
              currentUserId={currentUserId}
              currentUserName={demoUsers.find((user) => user.id === currentUserId)?.fullName ?? 'Demo user'}
            />
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.15fr_0.85fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 px-1">
              <Badge className="bg-white/80 text-slate-700 ring-slate-200/80">
                {session.waitlistMode === 'offer_then_confirm' ? 'Offer-confirm waitlist' : 'Auto-promote waitlist'}
              </Badge>
              <Badge className="bg-white/80 text-slate-700 ring-slate-200/80">{session.courtsBooked} courts booked</Badge>
            </div>

            <SessionParticipantList title="Going" emptyText="No one has joined yet." participants={session.confirmed} />

            <SessionParticipantList
              title="Waitlist"
              emptyText="Nobody is waiting right now."
              participants={session.waitlisted}
              showWaitlistPosition
            />

            <PromotionPendingNotice participants={session.promotionPending} />
          </div>

          <div className="space-y-4">
            <DemoUserSwitcher currentUserId={currentUserId} users={demoUsers} />

            <section className="rounded-[2.2rem] bg-white/80 px-5 py-5 ring-1 ring-slate-200/70">
              <h3 className="text-lg font-semibold text-slate-950">Venue</h3>
              <p className="mt-3 text-sm font-medium text-slate-900">{session.venueName ?? 'Venue TBD'}</p>
              <p className="mt-1 text-sm leading-6 text-slate-600">{session.venueAddress ?? 'Address not set'}</p>
            </section>

            <SessionParticipantList
              title="Recent changes"
              emptyText="No cancellations or no-shows yet."
              participants={session.history}
            />
          </div>
        </section>
      </section>
    </AppShell>
  );
}
