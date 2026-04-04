import { BellRing } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type { SessionParticipantView } from '@/lib/data/session-detail';

export function PromotionPendingNotice({ participants }: { participants: SessionParticipantView[] }) {
  if (participants.length === 0) {
    return null;
  }

  return (
    <Card className="border-amber-200 bg-amber-50/90">
      <CardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-amber-100 p-3 text-amber-700">
            <BellRing className="size-5" />
          </span>
          <div>
            <CardTitle className="text-amber-950">Promotion offers pending</CardTitle>
            <p className="mt-1 text-sm text-amber-800">These players have seats waiting on confirmation.</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <ul className="space-y-2 text-sm leading-7 text-amber-900">
          {participants.map((participant) => (
            <li key={participant.id} className="rounded-2xl border border-amber-200/80 bg-white/70 px-4 py-3">
              {participant.fullName} has a pending promotion offer from the waitlist.
            </li>
          ))}
        </ul>
      </CardContent>
    </Card>
  );
}
