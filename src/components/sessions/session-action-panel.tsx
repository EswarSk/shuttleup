import { cancelParticipationAction, joinSessionAction } from '@/app/(app)/app/sessions/actions';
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
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <p className="text-sm font-medium text-slate-500">Current demo player</p>
      <h2 className="mt-2 text-lg font-semibold tracking-tight text-slate-950">{currentUserName}</h2>
      <p className="mt-3 text-sm leading-7 text-slate-600">
        {currentUserState
          ? `Current status: ${currentUserState.responseStatus.replace('_', ' ')}.`
          : 'This player has not responded to the session yet.'}
      </p>

      <div className="mt-5 flex flex-wrap gap-3">
        <form action={joinSessionAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <button
            type="submit"
            disabled={isJoined}
            className="rounded-2xl bg-emerald-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-emerald-300"
          >
            {isJoined ? 'Already joined' : 'Join session'}
          </button>
        </form>

        <form action={cancelParticipationAction}>
          <input type="hidden" name="sessionId" value={session.id} />
          <button
            type="submit"
            disabled={!isJoined}
            className="rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-900 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:text-slate-400"
          >
            Cancel participation
          </button>
        </form>
      </div>
    </section>
  );
}
