import { CalendarRange } from 'lucide-react';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export function SessionListEmptyState() {
  return (
    <Card className="border-dashed border-slate-300 bg-white/85">
      <CardHeader>
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-slate-100 p-3 text-slate-700">
            <CalendarRange className="size-5" />
          </span>
          <div>
            <CardTitle>No sessions yet</CardTitle>
            <p className="mt-1 text-sm text-slate-600">Seed the local workspace to preview upcoming badminton schedules.</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <p className="max-w-2xl text-sm leading-7 text-slate-600">
          Run the local data workflow to create demo sessions, then this dashboard will populate with schedule cards,
          roster state, and waitlist activity.
        </p>
      </CardContent>
    </Card>
  );
}
