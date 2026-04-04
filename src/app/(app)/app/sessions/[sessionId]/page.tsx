import { notFound } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { DemoUserSwitcher } from '@/components/sessions/demo-user-switcher';
import { PromotionPendingNotice } from '@/components/sessions/promotion-pending-notice';
import { SessionActionPanel } from '@/components/sessions/session-action-panel';
import { SessionParticipantList } from '@/components/sessions/session-participant-list';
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
      subtitle="Session detail, roster state, and waitlist behavior for the live local beta slice."
    >
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <div className="space-y-4">
          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
              {formatDate(session.sessionDate, session.timezone)}
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{session.title}</h2>
            <div className="mt-5 grid gap-4 text-sm text-slate-600 md:grid-cols-2">
              <div>
                <p className="font-medium text-slate-950">Time</p>
                <p className="mt-1">
                  {formatTime(session.startAt, session.timezone)} - {formatTime(session.endAt, session.timezone)}
                </p>
              </div>
              <div>
                <p className="font-medium text-slate-950">Venue</p>
                <p className="mt-1">{session.venueName ?? 'Venue TBD'}</p>
                <p className="mt-1 text-xs text-slate-500">{session.venueAddress ?? 'Address not set'}</p>
              </div>
              <div>
                <p className="font-medium text-slate-950">Capacity</p>
                <p className="mt-1">
                  {session.confirmed.length}/{session.maxPlayers} confirmed
                </p>
              </div>
              <div>
                <p className="font-medium text-slate-950">Waitlist mode</p>
                <p className="mt-1">{session.waitlistMode === 'offer_then_confirm' ? 'Offer then confirm' : 'Auto-promote'}</p>
              </div>
            </div>
          </section>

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

          <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <h2 className="text-lg font-semibold tracking-tight text-slate-950">Session notes</h2>
            <p className="mt-4 text-sm leading-7 text-slate-600">{session.notes ?? 'No special notes yet.'}</p>
          </section>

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
