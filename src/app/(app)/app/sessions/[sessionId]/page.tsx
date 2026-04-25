import { Clock3, MapPin, Shield, Users } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { DemoUserSwitcher } from '@/components/sessions/demo-user-switcher';
import { PromotionPendingNotice } from '@/components/sessions/promotion-pending-notice';
import { SessionActionPanel } from '@/components/sessions/session-action-panel';
import { SessionParticipantList } from '@/components/sessions/session-participant-list';
import { SessionPlayerPanel } from '@/components/sessions/session-player-panel';
import { Badge } from '@/components/ui/badge';
import { internalApiFetch } from '@/lib/api/client';
import type { SessionDetailResponse, SessionPaymentResponse } from '@/lib/api/types';
import { getCurrentDemoUserId, getDemoUserOptions } from '@/lib/dev/current-user';

function formatDate(date: Date | string, timezone: string) {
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

function formatCurrency(amount: number) {
  return amount === 0 ? 'Free' : `$${amount.toFixed(0)}`;
}

export default async function SessionDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams?: Promise<{ notice?: string }>;
}) {
  const { sessionId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const currentUserId = await getCurrentDemoUserId();

  if (!currentUserId) {
    redirect('/auth/sign-in');
  }

  const response = await internalApiFetch(`/api/sessions/${sessionId}`);

  if (response.status === 404) {
    notFound();
  }

  if (!response.ok) {
    throw new Error('Unable to load session detail');
  }

  const { session } = (await response.json()) as SessionDetailResponse;
  const demoUsers = getDemoUserOptions();

  const currentUserPromotionPending = session.promotionPending.some((participant) => participant.userId === currentUserId);
  const spotsLeft = Math.max(0, session.maxPlayers - session.confirmed.length - session.promotionPending.length);
  const spotBadgeLabel = currentUserPromotionPending
    ? 'Seat reserved for offer acceptance'
    : spotsLeft > 0
      ? `${spotsLeft} spots left`
      : session.waitlisted.length > 0
        ? 'Waitlist open'
        : 'Full';

  // Find current user's participant record
  const allParticipants = [...session.confirmed, ...session.promotionPending, ...session.waitlisted];
  const currentParticipant = allParticipants.find((p) => p.userId === currentUserId) ?? null;
  const isConfirmed = currentParticipant?.responseStatus === 'confirmed';
  const isActiveParticipant =
    currentParticipant?.responseStatus === 'confirmed' ||
    currentParticipant?.responseStatus === 'waitlisted' ||
    currentParticipant?.responseStatus === 'promoted_pending';

  // Fetch payment data if session has cost and user is a participant
  let paymentData: SessionPaymentResponse | null = null;
  if (session.costPerPlayer > 0 && isActiveParticipant) {
    try {
      const paymentRes = await internalApiFetch(`/api/sessions/${sessionId}/payment`);
      if (paymentRes.ok) {
        paymentData = (await paymentRes.json()) as SessionPaymentResponse;
      }
    } catch {
      // Payment data optional
    }
  }

  return (
    <AppShell title={session.title} subtitle="Time, place, lineup, and RSVP — all in one smooth decision screen.">
      <section className="space-y-5">
        {notice ? (
          <section className="rounded-[2rem] bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900 ring-1 ring-emerald-100">
            {notice}
          </section>
        ) : null}

        <section className="overflow-hidden rounded-[2.8rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_40%,#0f766e_100%)] px-6 py-7 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.85)] sm:px-8 sm:py-9">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/12 text-white ring-white/10">{formatDate(session.sessionDate, session.timezone)}</Badge>
            <Badge className="bg-white/12 text-white ring-white/10">{spotBadgeLabel}</Badge>
          </div>

          <h2 className="mt-5 max-w-3xl text-[2.2rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[3.4rem]">
            {session.title}
          </h2>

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
              {session.confirmed.length}/{session.maxPlayers} confirmed · {formatCurrency(session.costPerPlayer)}
            </span>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-7 text-slate-200">{session.notes ?? 'Open the session, scan the lineup, and jump in if it fits.'}</p>

          <div className="mt-7 max-w-2xl">
            <SessionActionPanel
              session={session}
              currentUserId={currentUserId}
              currentUserName={demoUsers.find((user) => user.id === currentUserId)?.fullName ?? 'Player'}
            />
          </div>
        </section>

        {/* Player status + payment + add guest panel */}
        {isActiveParticipant && currentParticipant && (
          <div className="space-y-3">
            <SessionPlayerPanel
              sessionId={sessionId}
              participantStatus={
                currentParticipant.responseStatus as 'confirmed' | 'waitlisted' | 'promoted_pending'
              }
              waitlistPosition={currentParticipant.waitlistPosition}
              offerExpiresAt={currentParticipant?.offerExpiresAt ?? null}
              paymentStatus={paymentData?.my_payment_status ?? 'pending'}
              paymentAmountCents={paymentData?.payment_amount_cents ?? 0}
              recipientName={paymentData?.payment_recipient_name ?? ''}
              recipientZelle={paymentData?.payment_recipient_zelle ?? ''}
              isConfirmed={isConfirmed}
            />
          </div>
        )}

        <section className="grid gap-4 2xl:grid-cols-[1.12fr_0.88fr]">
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
            <DemoUserSwitcher currentUserId={currentUserId} users={demoUsers} sessionId={session.id} />

            {/* Admin link */}
            <Link
              href={`/app/sessions/${sessionId}/admin`}
              className="flex items-center gap-3 rounded-[2rem] bg-white/80 px-5 py-4 text-sm font-medium text-slate-700 ring-1 ring-slate-200/70 transition hover:bg-white hover:text-slate-950"
            >
              <span className="flex size-8 items-center justify-center rounded-full bg-slate-100">
                <Shield className="size-4 text-slate-600" />
              </span>
              Admin dashboard
            </Link>

            <section className="rounded-[2.4rem] bg-white/84 p-6 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl">
              <h3 className="text-lg font-semibold tracking-tight text-slate-950">Venue</h3>
              <p className="mt-4 text-base font-semibold text-slate-950">{session.venueName ?? 'Venue TBD'}</p>
              <p className="mt-2 text-sm leading-7 text-slate-600">{session.venueAddress ?? 'Address not set'}</p>
            </section>

            <SessionParticipantList title="Recent changes" emptyText="No cancellations or no-shows yet." participants={session.history} />
          </div>
        </section>
      </section>
    </AppShell>
  );
}
