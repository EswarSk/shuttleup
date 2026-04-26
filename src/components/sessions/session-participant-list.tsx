import { Clock3, Medal, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import type { SessionParticipantView } from '@/lib/data/session-detail';

function skillTone(skillLevel: SessionParticipantView['skillLevel']) {
  switch (skillLevel) {
    case 'beginner':
      return 'bg-sky-50 text-sky-700 ring-sky-100';
    case 'intermediate':
      return 'bg-emerald-50 text-emerald-700 ring-emerald-100';
    case 'advanced':
      return 'bg-amber-50 text-amber-700 ring-amber-100';
    case 'competitive':
      return 'bg-rose-50 text-rose-700 ring-rose-100';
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
    <Card className="bg-white/78 ring-1 ring-slate-200/70">
      <CardContent className="p-5 sm:p-6">
        <h3 className="text-lg font-semibold text-slate-950">{title}</h3>

        {participants.length === 0 ? (
          <div className="mt-4 rounded-[1.25rem] bg-slate-50/85 p-5 text-sm leading-7 text-slate-500">{emptyText}</div>
        ) : (
          <ul className="mt-4 space-y-3">
            {participants.map((participant) => (
              <li
                key={participant.id}
                className="flex flex-col gap-3 rounded-[1.25rem] bg-slate-50/88 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-3">
                    <span className="flex size-11 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white">
                      {participant.fullName
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                    <div className="min-w-0">
                      <p className="truncate font-semibold text-slate-950">{participant.fullName}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <UserRound className="size-3.5" />
                          {participant.responseStatus.replace('_', ' ')}
                        </span>
                        {showWaitlistPosition && participant.waitlistPosition ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3.5" />Queue #{participant.waitlistPosition}
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <Badge className={skillTone(participant.skillLevel)}>
                    <Medal className="mr-1 size-3.5" />
                    {participant.skillLevel}
                  </Badge>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
