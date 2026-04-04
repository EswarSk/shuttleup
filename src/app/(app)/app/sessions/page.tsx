import { CalendarClock, Sparkles } from 'lucide-react';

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
      title="Sessions"
      subtitle="Upcoming badminton sessions with stronger visual hierarchy, clearer roster state, and a more product-ready responsive layout."
    >
      <section className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-center">
        <Card className="border-slate-200/80 bg-white/90">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">
                <Sparkles className="size-4" />
                Beta scheduler view
              </div>
              <p className="mt-2 text-sm leading-7 text-slate-600">
                Inspect upcoming matches, understand capacity instantly, and drill into waitlist or roster activity without a raw spreadsheet feel.
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <Badge className="border-slate-200 bg-slate-100 text-slate-700">{sessions.length} sessions</Badge>
              <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">Responsive UI refresh</Badge>
            </div>
          </CardContent>
        </Card>

        <div className="inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white/80 px-4 py-3 text-sm text-slate-600 shadow-sm">
          <CalendarClock className="size-4 text-emerald-600" />
          Live seeded data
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
