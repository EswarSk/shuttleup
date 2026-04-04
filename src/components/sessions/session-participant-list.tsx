import type { SessionParticipantView } from '@/lib/data/session-detail';

function skillTone(skillLevel: SessionParticipantView['skillLevel']) {
  switch (skillLevel) {
    case 'beginner':
      return 'bg-sky-50 text-sky-700';
    case 'intermediate':
      return 'bg-emerald-50 text-emerald-700';
    case 'advanced':
      return 'bg-amber-50 text-amber-700';
    case 'competitive':
      return 'bg-rose-50 text-rose-700';
  }
}

export function SessionParticipantList({
  title,
  emptyText,
  participants,
  showWaitlistPosition = false,
}: {
  title: string;
  emptyText: string;
  participants: SessionParticipantView[];
  showWaitlistPosition?: boolean;
}) {
  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
      <h2 className="text-lg font-semibold tracking-tight text-slate-950">{title}</h2>

      {participants.length === 0 ? (
        <p className="mt-4 text-sm leading-7 text-slate-500">{emptyText}</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {participants.map((participant) => (
            <li
              key={participant.id}
              className="flex items-center justify-between gap-3 rounded-2xl border border-slate-100 bg-slate-50 px-4 py-3"
            >
              <div>
                <div className="flex items-center gap-2">
                  <p className="font-medium text-slate-950">{participant.fullName}</p>
                  {showWaitlistPosition && participant.waitlistPosition ? (
                    <span className="rounded-full bg-slate-200 px-2 py-0.5 text-[11px] font-semibold text-slate-700">
                      #{participant.waitlistPosition}
                    </span>
                  ) : null}
                </div>
                <p className="mt-1 text-xs text-slate-500">Status: {participant.responseStatus.replace('_', ' ')}</p>
              </div>

              <span className={`rounded-full px-3 py-1 text-xs font-medium ${skillTone(participant.skillLevel)}`}>
                {participant.skillLevel}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
