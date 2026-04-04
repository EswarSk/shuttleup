import { SlidersHorizontal } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { SessionListEmptyState } from '@/components/sessions/session-list-empty-state';
import { SessionSummaryCard } from '@/components/sessions/session-summary-card';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';
import { getSessionSummaries } from '@/lib/data/session-list';

export default function SessionsPage() {
  const sessions = getSessionSummaries();

  return (
    <AppShell
      title="Discover sessions"
      subtitle="Browse upcoming badminton runs, see whether spots are available, and jump straight into the details that matter."
    >
      <section className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <Card className="border-slate-200/80 bg-white/90">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-sm leading-7 text-slate-600">
                This should feel like session discovery, not back-office management: quickly understand timing, venue,
                and whether you can still grab a spot.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className="border-slate-200 bg-slate-100 text-slate-700">{sessions.length} upcoming</Badge>
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">Responsive app UI</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-4 py-3 text-sm text-slate-600 shadow-sm">
          <SlidersHorizontal className="size-4 text-emerald-600" />
          Filters next
        </div>
      </section>

      <section className="mt-6">
        {sessions.length === 0 ? (
          <SessionListEmptyState />
        ) : (
          <section className="grid gap-4 xl:grid-cols-2">
            {sessions.map((session) => (
              <SessionSummaryCard key={session.id} session={session} />
            ))}
          </section>
        )}
      </section>
    </AppShell>
  );
}
