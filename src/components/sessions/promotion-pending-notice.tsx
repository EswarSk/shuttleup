import { BellRing } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';
import type { SessionParticipantView } from '@/lib/data/session-detail';

export function PromotionPendingNotice({ participants }: { participants: SessionParticipantView[] }) {
  if (participants.length === 0) {
    return null;
  }

  return (
    <Card className="bg-amber-50/88 ring-1 ring-amber-100">
      <CardContent className="p-5 sm:p-6">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-amber-100 text-amber-700">
            <BellRing className="size-5" />
          </span>
          <div>
            <h3 className="text-lg font-semibold text-amber-950">Seat offer waiting</h3>
            <p className="text-sm text-amber-800">These spots are reserved until the next player accepts or passes.</p>
          </div>
        </div>
        <ul className="mt-4 space-y-2 text-sm leading-7 text-amber-900">
          {participants.map((participant) => (
            <li key={participant.id} className="rounded-[1.25rem] bg-white/80 px-4 py-3">
              {participant.fullName} has a seat offer waiting for confirmation.
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
