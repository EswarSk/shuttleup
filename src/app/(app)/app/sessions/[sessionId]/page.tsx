import { notFound } from 'next/navigation';
import { CalendarDays, Clock3, MapPin, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { DemoUserSwitcher } from '@/components/sessions/demo-user-switcher';
import { PromotionPendingNotice } from '@/components/sessions/promotion-pending-notice';
import { SessionActionPanel } from '@/components/sessions/session-action-panel';
import { SessionParticipantList } from '@/components/sessions/session-participant-list';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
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

export default async function SessionDetailPage({ params }: { params: Promise<{ sessionId: string }> }) {
  const { sessionId } = await params;
  const currentUserId = await getCurrentDemoUserId();
  const demoUsers = getDemoUserOptions();
  const session = getSessionDetail(sessionId);

  if (!session) {
    notFound();
  }

  return (
    <AppShell
      title={session.title}
      subtitle="A richer operations view for venue context, player movement, and live demo actions in the ShuttleUp beta."
    >
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <Card className="border-slate-200/80 bg-white/90">
            <CardContent className="p-6 sm:p-8">
              <div className="flex flex-wrap items-center gap-2">
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">{formatDate(session.sessionDate, session.timezone)}</Badge>
                <Badge>{session.waitlistMode === 'offer_then_confirm' ? 'Offer-confirm waitlist' : 'Auto-promote waitlist'}</Badge>
              </div>

              <h2 className="mt-4 text-3xl font-semibold tracking-tight text-slate-950">{session.title}</h2>
              <p className="mt-3 max-w-3xl text-sm leading-7 text-slate-600">
                Inspect logistics, roster balance, and live participation state from one detail view built for operators.
              </p>

              <div className="mt-6 grid gap-3 md:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <Clock3 className="size-4" />
                    <span className="text-xs uppercase tracking-[0.2em]">Time</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-950">
                    {formatTime(session.startAt, session.timezone)} - {formatTime(session.endAt, session.timezone)}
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
                    <span className="text-xs uppercase tracking-[0.2em]">Capacity</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-950">
                    {session.confirmed.length}/{session.maxPlayers} confirmed
                  </p>
                  <p className="mt-1 text-xs text-slate-500">{session.waitlisted.length} waitlisted</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                  <div className="flex items-center gap-2 text-slate-500">
                    <CalendarDays className="size-4" />
                    <span className="text-xs uppercase tracking-[0.2em]">Mode</span>
                  </div>
                  <p className="mt-3 text-sm font-semibold text-slate-950">{session.waitlistMode === 'offer_then_confirm' ? 'Offer then confirm' : 'Auto-promote'}</p>
                </div>
              </div>

              <Separator className="my-6" />

              <div>
                <h3 className="text-sm font-semibold uppercase tracking-[0.2em] text-slate-500">Session notes</h3>
                <p className="mt-3 text-sm leading-7 text-slate-600">{session.notes ?? 'No special notes yet.'}</p>
              </div>
            </CardContent>
          </Card>

          <SessionParticipantList
            title="Confirmed players"
            emptyText="No confirmed players yet."
            participants={session.confirmed}
          />

          <SessionParticipantList
            title="Waitlist"
            emptyText="No one is waiting right now."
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
            title="Recent history"
            emptyText="No cancellations or no-shows logged for this session yet."
            participants={session.history}
          />
        </div>
      </section>
    </AppShell>
  );
}
