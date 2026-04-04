import { cancelParticipationAction, joinSessionAction } from '@/app/(app)/app/sessions/actions';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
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
    <Card className="border-slate-200/80 bg-slate-950 text-white">
      <CardHeader className="pb-4">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Active player</p>
            <CardTitle className="mt-2 text-white">{currentUserName}</CardTitle>
          </div>
          <Badge className="border-white/10 bg-white/10 text-slate-100">
            {currentUserState ? currentUserState.responseStatus.replace('_', ' ') : 'not joined'}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-5">
        <p className="text-sm leading-7 text-slate-300">
          {currentUserState
            ? `This player is currently ${currentUserState.responseStatus.replace('_', ' ')} for the session.`
            : 'This player is not in the roster yet. Join to test seat allocation and waitlist behavior.'}
        </p>

        <div className="grid gap-3 sm:grid-cols-2">
          <form action={joinSessionAction}>
            <input type="hidden" name="sessionId" value={session.id} />
            <Button type="submit" variant="secondary" size="lg" disabled={isJoined} className="w-full">
              {isJoined ? 'Already joined' : 'Join session'}
            </Button>
          </form>

          <form action={cancelParticipationAction}>
            <input type="hidden" name="sessionId" value={session.id} />
            <Button type="submit" variant="outline" size="lg" disabled={!isJoined} className="w-full border-white/15 bg-white/5 text-white hover:bg-white/10">
              Cancel participation
            </Button>
          </form>
        </div>
      </CardContent>
    </Card>
  );
}
