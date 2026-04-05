import { cancelParticipationAction, joinSessionAction } from '@/app/(app)/app/sessions/actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import type { SessionDetail } from '@/lib/data/session-detail';

function getCurrentUserState(session: SessionDetail, currentUserId: string) {
  const allParticipants = [...session.confirmed, ...session.waitlisted, ...session.history];
  return allParticipants.find((participant) => participant.userId === currentUserId) ?? null;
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
  const isJoined = currentUserState?.responseStatus === 'confirmed' || currentUserState?.responseStatus === 'waitlisted';

  return (
    <div className="rounded-[1.7rem] bg-white/8 px-5 py-5 text-white ring-1 ring-white/12 backdrop-blur-xl">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-slate-300">RSVP as</p>
          <h3 className="mt-2 text-xl font-semibold text-white">{currentUserName}</h3>
        </div>
        <Badge className="bg-white/10 text-white ring-white/10">
          {currentUserState ? currentUserState.responseStatus.replace('_', ' ') : 'not joined'}
        </Badge>
      </div>

      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        <form action={joinSessionAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <Button type="submit" variant="secondary" size="lg" disabled={isJoined} className="w-full">
            {isJoined ? 'Already in' : 'Join session'}
          </Button>
        </form>

        <form action={cancelParticipationAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <Button type="submit" variant="outline" size="lg" disabled={!isJoined} className="w-full bg-white/10 text-white ring-white/10 hover:bg-white/16">
            Leave session
          </Button>
        </form>
      </div>
    </div>
  );
}
