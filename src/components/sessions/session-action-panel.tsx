'use client';

import { useRef } from 'react';

import {
  acceptPromotionAction,
  cancelParticipationAction,
  declinePromotionAction,
  joinSessionAction,
} from '@/app/(app)/app/sessions/actions';
import { Button } from '@/components/ui/button';
import type { SessionDetail, SessionParticipantView } from '@/lib/data/session-detail';

function getCurrentUserState(session: SessionDetail, currentUserId: string) {
  const allParticipants = [...session.confirmed, ...session.promotionPending, ...session.waitlisted, ...session.history];
  return allParticipants.find((participant) => participant.userId === currentUserId) ?? null;
}

function getStatusLabel(currentUserState: SessionParticipantView | null) {
  if (!currentUserState) {
    return 'Not joined';
  }

  switch (currentUserState.responseStatus) {
    case 'confirmed':
      return 'Confirmed';
    case 'waitlisted':
      return currentUserState.waitlistPosition ? `Waitlist #${currentUserState.waitlistPosition}` : 'Waitlisted';
    case 'promoted_pending':
      return 'Seat offered';
    case 'cancelled':
      return 'Cancelled';
    default:
      return currentUserState.responseStatus.replace('_', ' ');
  }
}

function PromotionActions({ session }: { session: SessionDetail }) {
  const dialogRef = useRef<HTMLDialogElement>(null);

  return (
    <>
      <div className="mt-5 flex flex-col gap-2">
        <form action={acceptPromotionAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <button
            type="submit"
            className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-[0_12px_30px_-14px_rgba(16,185,129,0.8)] transition hover:bg-emerald-400"
          >
            Accept seat
          </button>
        </form>

        <button
          type="button"
          className="inline-flex h-10 w-full items-center justify-center rounded-full text-[13px] font-medium text-slate-300 transition hover:text-white"
          onClick={() => dialogRef.current?.showModal()}
        >
          Pass for now
        </button>
      </div>

      <dialog
        ref={dialogRef}
        className="m-auto w-full max-w-sm rounded-[1.75rem] bg-white p-6 shadow-2xl backdrop:bg-slate-950/60"
        onClose={() => dialogRef.current?.close()}
      >
        <h2 className="text-lg font-semibold text-slate-950">Pass on this seat?</h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          The next player on the waitlist will be offered your spot immediately. This can&apos;t be undone.
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => dialogRef.current?.close()} className="w-full">
            Keep my seat
          </Button>
          <form action={declinePromotionAction}>
            <input type="hidden" name="sessionId" value={session.id} />
            <Button type="submit" variant="destructive" className="w-full">
              Pass for now
            </Button>
          </form>
        </div>
      </dialog>
    </>
  );
}

function renderActionButtons({
  currentUserState,
  session,
}: {
  currentUserState: SessionParticipantView | null;
  session: SessionDetail;
}) {
  if (currentUserState?.responseStatus === 'promoted_pending') {
    return <PromotionActions session={session} />;
  }

  const isJoined = currentUserState?.responseStatus === 'confirmed' || currentUserState?.responseStatus === 'waitlisted';
  const joinLabel = currentUserState?.responseStatus === 'waitlisted' ? 'Already waitlisted' : isJoined ? 'Already joined' : 'Join session';
  const leaveLabel = currentUserState?.responseStatus === 'waitlisted' ? 'Leave waitlist' : 'Leave session';

  return (
    <div className="mt-5 flex flex-col gap-2">
      <form action={joinSessionAction}>
        <input type="hidden" name="sessionId" value={session.id} />
        <button
          type="submit"
          disabled={isJoined}
          className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-[0_12px_30px_-14px_rgba(16,185,129,0.8)] transition hover:bg-emerald-400 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {joinLabel}
        </button>
      </form>

      {isJoined && (
        <form action={cancelParticipationAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <button
            type="submit"
            className="inline-flex h-10 w-full items-center justify-center rounded-full text-[13px] font-medium text-slate-300 transition hover:text-white"
          >
            {leaveLabel}
          </button>
        </form>
      )}
    </div>
  );
}

export function SessionActionPanel({
  session,
  currentUserId,
  currentUserName,
}: {
  session: SessionDetail;
  currentUserId: string;
  currentUserName: string;
}) {
  const currentUserState = getCurrentUserState(session, currentUserId);

  return (
    <div className="rounded-xl bg-white/10 px-5 py-5 text-white">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">RSVP as</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{currentUserName}</h3>
        </div>
        <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-white">{getStatusLabel(currentUserState)}</span>
      </div>

      {currentUserState?.responseStatus === 'promoted_pending' ? (
        <p className="mt-4 text-sm leading-7 text-slate-200">
          A seat is being held for you. Confirm now to lock it in, or pass and let the next player move up.
        </p>
      ) : null}

      {renderActionButtons({ currentUserState, session })}
    </div>
  );
}
