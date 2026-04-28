import { Clock3, MapPin, Shield, Users } from 'lucide-react';
import Link from 'next/link';
import { notFound, redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { PromotionPendingNotice } from '@/components/sessions/promotion-pending-notice';
import { SessionActionPanel } from '@/components/sessions/session-action-panel';
import { SessionParticipantList } from '@/components/sessions/session-participant-list';
import { SessionPlayerPanel } from '@/components/sessions/session-player-panel';
import { internalApiFetch } from '@/lib/api/client';
import type { SessionDetailResponse, SessionPaymentResponse } from '@/lib/api/types';
import { getCurrentUser, getCurrentUserId } from '@/lib/auth/session';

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
  searchParams?: Promise<{ notice?: string; noticeType?: string }>;
}) {
  const { sessionId } = await params;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const noticeType = resolvedSearchParams?.noticeType;
  const currentUserId = await getCurrentUserId();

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
  const currentUser = await getCurrentUser();
  const currentUserName = currentUser?.fullName ?? 'Player';

  const currentUserPromotionPending = session.promotionPending.some((participant) => participant.userId === currentUserId);
  const spotsLeft = Math.max(0, session.maxPlayers - session.confirmed.length - session.promotionPending.length - session.guestCount);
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
          <div className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
            {notice}
          </div>
        ) : null}

        <section className="overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_40%,#0f766e_100%)] px-6 py-7 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.85)] sm:px-8 sm:py-9">
          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-semibold text-white">{formatDate(session.sessionDate, session.timezone)}</span>
            <span className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${currentUserPromotionPending ? 'bg-blue-400/25 text-blue-200' : spotsLeft > 0 ? 'bg-emerald-400/25 text-emerald-200' : 'bg-amber-400/25 text-amber-200'}`}>
              {spotBadgeLabel}
            </span>
          </div>

          <h2 className="mt-4 max-w-3xl text-[1.9rem] font-semibold leading-tight tracking-[-0.04em] sm:text-[2.8rem]">
            {session.title}
          </h2>

          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-300">
            <span className="inline-flex items-center gap-1.5">
              <Clock3 className="size-3.5" />
              {formatTime(session.startAt, session.timezone)} – {formatTime(session.endAt, session.timezone)}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="size-3.5" />
              {session.venueName ?? 'Venue TBD'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Users className="size-3.5" />
              {session.confirmed.length + session.promotionPending.length + session.guestCount}/{session.maxPlayers} · {formatCurrency(session.costPerPlayer)}
            </span>
          </div>

          {/* Capacity bar */}
          <div className="mt-5">
            <div className="h-1 w-full rounded-full bg-white/20">
              <div
                className="h-1 rounded-full bg-emerald-400"
                style={{ width: `${Math.min(100, ((session.confirmed.length + session.promotionPending.length + session.guestCount) / session.maxPlayers) * 100)}%` }}
              />
            </div>
          </div>

          {session.notes && (
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">{session.notes}</p>
          )}

          <div className="mt-6 max-w-2xl">
            <SessionActionPanel
              session={session}
              currentUserId={currentUserId}
              currentUserName={currentUserName}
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
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-500 shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
                {session.waitlistMode === 'offer_then_confirm' ? 'Offer-confirm waitlist' : 'Auto-promote waitlist'}
              </span>
              <span className="rounded-full bg-white px-3 py-1 text-[11px] font-semibold text-slate-500 shadow-[0_1px_4px_rgba(0,0,0,0.08)]">
                {session.courtsBooked} {session.courtsBooked === 1 ? 'court' : 'courts'} booked
              </span>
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

          <div className="space-y-3">
            {/* Venue card */}
            <div className="overflow-hidden rounded-2xl bg-white border border-slate-100">
              <div className="px-5 py-4">
                <p className="text-[10px] font-semibold uppercase tracking-widest text-slate-400">Venue</p>
                <p className="mt-2 text-sm font-bold text-slate-950">{session.venueName ?? 'Venue TBD'}</p>
                {session.venueAddress && (
                  <p className="mt-1 text-xs leading-5 text-slate-500">{session.venueAddress}</p>
                )}
              </div>
            </div>

            {/* Admin link — organizer only */}
            {session.createdByUserId === currentUserId && (
              <Link
                href={`/app/sessions/${sessionId}/admin`}
                className="flex items-center gap-3 rounded-2xl bg-white px-5 py-4 border border-slate-100 transition hover:shadow-[0_4px_16px_rgba(0,0,0,0.12)]"
              >
                <span className="flex size-8 shrink-0 items-center justify-center rounded-xl bg-slate-100">
                  <Shield className="size-4 text-slate-600" />
                </span>
                <span className="text-sm font-semibold text-slate-950">Admin dashboard</span>
              </Link>
            )}

            <SessionParticipantList title="Recent changes" emptyText="No cancellations or no-shows yet." participants={session.history} />
          </div>
        </section>
      </section>
    </AppShell>
  );
}
