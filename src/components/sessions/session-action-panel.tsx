import {
  acceptPromotionAction,
  cancelParticipationAction,
  declinePromotionAction,
  joinSessionAction,
} from '@/app/(app)/app/sessions/actions';
import { Badge } from '@/components/ui/badge';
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

function renderActionButtons({
  currentUserState,
  session,
}: {
  currentUserState: SessionParticipantView | null;
  session: SessionDetail;
}) {
  if (currentUserState?.responseStatus === 'promoted_pending') {
    return (
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <form action={acceptPromotionAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <Button type="submit" variant="secondary" size="lg" className="w-full">
            Accept seat
          </Button>
        </form>

        <form action={declinePromotionAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <Button
            type="submit"
            variant="outline"
            size="lg"
            className="w-full bg-white/10 text-white ring-white/10 hover:bg-white/16"
          >
            Pass for now
          </Button>
        </form>
      </div>
    );
  }

  const isJoined = currentUserState?.responseStatus === 'confirmed' || currentUserState?.responseStatus === 'waitlisted';
  const joinLabel = currentUserState?.responseStatus === 'waitlisted' ? 'Already waitlisted' : isJoined ? 'Already joined' : 'Join session';
  const leaveLabel = currentUserState?.responseStatus === 'waitlisted' ? 'Leave waitlist' : 'Leave session';

  return (
    <div className="mt-5 grid gap-3 sm:grid-cols-2">
      <form action={joinSessionAction}>
        <input type="hidden" name="sessionId" value={session.id} />
        <Button type="submit" variant="secondary" size="lg" disabled={isJoined} className="w-full">
          {joinLabel}
        </Button>
      </form>

      <form action={cancelParticipationAction}>
        <input type="hidden" name="sessionId" value={session.id} />
        <Button
          type="submit"
          variant="outline"
          size="lg"
          disabled={!isJoined}
          className="w-full bg-white/10 text-white ring-white/10 hover:bg-white/16"
        >
          {leaveLabel}
        </Button>
      </form>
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
    <div className="rounded-[1.7rem] bg-white/8 px-5 py-5 text-white ring-1 ring-white/12 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">RSVP as</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{currentUserName}</h3>
        </div>
        <Badge className="bg-white/10 text-white ring-white/10">{getStatusLabel(currentUserState)}</Badge>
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
