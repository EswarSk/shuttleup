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
      subtitle="See the essentials quickly: where it is, when it starts, whether there’s room, and who’s already in."
    >
      <section className="space-y-5">
        <section className="overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#111827_0%,#1f2937_40%,#0f766e_100%)] px-6 py-7 text-white shadow-[0_30px_100px_-45px_rgba(15,23,42,0.68)] sm:px-8 sm:py-8">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/10 text-white ring-white/10">{formatDate(session.sessionDate, session.timezone)}</Badge>
            <Badge className="bg-white/10 text-white ring-white/10">
              {spotsLeft > 0 ? `${spotsLeft} spots left` : `${session.waitlisted.length > 0 ? 'Waitlist open' : 'Full'}`}
            </Badge>
          </div>

          <h2 className="mt-4 text-3xl font-semibold tracking-tight text-white sm:text-4xl">{session.title}</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-200">{session.notes ?? 'Open the session, check the lineup, and join if there’s room.'}</p>

          <div className="mt-6 grid gap-3 sm:grid-cols-3">
            <div className="rounded-[1.5rem] bg-white/10 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-300">
                <Clock3 className="size-4" />
                Time
              </div>
              <p className="mt-3 text-sm font-semibold text-white">
                {formatTime(session.startAt, session.timezone)} – {formatTime(session.endAt, session.timezone)}
              </p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-300">
                <MapPin className="size-4" />
                Venue
              </div>
              <p className="mt-3 text-sm font-semibold text-white">{session.venueName ?? 'Venue TBD'}</p>
              <p className="mt-1 text-xs text-slate-300">{session.venueAddress ?? 'Address not set'}</p>
            </div>
            <div className="rounded-[1.5rem] bg-white/10 p-4 backdrop-blur-xl">
              <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] text-slate-300">
                <Users className="size-4" />
                Players
              </div>
              <p className="mt-3 text-sm font-semibold text-white">{session.confirmed.length}/{session.maxPlayers} joined</p>
              <p className="mt-1 text-xs text-slate-300">{session.waitlisted.length} waiting · {formatCurrency(session.costPerPlayer)}</p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 xl:grid-cols-[1.12fr_0.88fr]">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2 px-1">
              <Badge className="bg-white/80 text-slate-700 ring-slate-200/80">
                {session.waitlistMode === 'offer_then_confirm' ? 'Offer-confirm waitlist' : 'Auto-promote waitlist'}
              </Badge>
              <Badge className="bg-white/80 text-slate-700 ring-slate-200/80">{session.courtsBooked} courts booked</Badge>
            </div>

            <SessionParticipantList title="Players in" emptyText="No one has joined yet." participants={session.confirmed} />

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

            <SessionActionPanel
              session={session}
              currentUserId={currentUserId}
              currentUserName={demoUsers.find((user) => user.id === currentUserId)?.fullName ?? 'Demo user'}
            />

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
