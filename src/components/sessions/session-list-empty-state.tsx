import { CalendarRange } from 'lucide-react';

import { Card, CardContent } from '@/components/ui/card';

export function SessionListEmptyState() {
  return (
    <Card className="bg-white/76 ring-1 ring-slate-200/70">
      <CardContent className="p-8">
        <span className="flex size-12 items-center justify-center rounded-full bg-slate-100 text-slate-700">
          <CalendarRange className="size-5" />
        </span>
        <h2 className="mt-4 text-xl font-semibold text-slate-950">No sessions yet</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          Once demo sessions are seeded, they’ll appear here as clean, tappable cards instead of raw admin rows.
        </p>
      </CardContent>
    </Card>
  );
}
