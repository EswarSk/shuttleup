import { Clock3, Medal, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SessionParticipantView } from '@/lib/data/session-detail';

function skillTone(skillLevel: SessionParticipantView['skillLevel']) {
  switch (skillLevel) {
    case 'beginner':
      return 'border-sky-200 bg-sky-50 text-sky-700';
    case 'intermediate':
      return 'border-emerald-200 bg-emerald-50 text-emerald-700';
    case 'advanced':
      return 'border-amber-200 bg-amber-50 text-amber-700';
    case 'competitive':
      return 'border-rose-200 bg-rose-50 text-rose-700';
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
    <Card className="border-slate-200/80 bg-white/90">
      <CardHeader className="pb-4">
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {participants.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-200 bg-slate-50/70 p-5 text-sm leading-7 text-slate-500">
            {emptyText}
          </div>
        ) : (
          <ul className="space-y-3">
            {participants.map((participant) => (
              <li
                key={participant.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="flex size-10 items-center justify-center rounded-2xl bg-slate-900 text-sm font-semibold text-white">
                      {participant.fullName
                        .split(' ')
                        .map((part) => part[0])
                        .join('')
                        .slice(0, 2)}
                    </span>
                    <div>
                      <p className="font-semibold text-slate-950">{participant.fullName}</p>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-xs text-slate-500">
                        <span className="inline-flex items-center gap-1">
                          <UserRound className="size-3.5" />
                          {participant.responseStatus.replace('_', ' ')}
                        </span>
                        {showWaitlistPosition && participant.waitlistPosition ? (
                          <span className="inline-flex items-center gap-1">
                            <Clock3 className="size-3.5" />#{participant.waitlistPosition} in queue
                          </span>
                        ) : null}
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {showWaitlistPosition && participant.waitlistPosition ? <Badge>Queue #{participant.waitlistPosition}</Badge> : null}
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
