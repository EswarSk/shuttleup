import type { SessionParticipantView } from '@/lib/data/session-detail';

export function PromotionPendingNotice({ participants }: { participants: SessionParticipantView[] }) {
  if (participants.length === 0) {
    return null;
  }

  return (
    <section className="rounded-3xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
      <h2 className="text-lg font-semibold tracking-tight text-amber-950">Pending promotion offers</h2>
      <ul className="mt-4 space-y-2 text-sm leading-7 text-amber-900">
        {participants.map((participant) => (
          <li key={participant.id}>
            {participant.fullName} has a pending promotion offer from the waitlist.
          </li>
        ))}
      </ul>
    </section>
  );
}
