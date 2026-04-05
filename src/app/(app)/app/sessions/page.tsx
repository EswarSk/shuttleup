import { SlidersHorizontal } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { SessionListEmptyState } from '@/components/sessions/session-list-empty-state';
import { SessionSummaryCard } from '@/components/sessions/session-summary-card';
import { Badge } from '@/components/ui/badge';
import { getSessionSummaries } from '@/lib/data/session-list';

export default function SessionsPage() {
  const sessions = getSessionSummaries();

  return (
    <AppShell
      title="Discover sessions"
      subtitle="Browse upcoming badminton runs, see whether there’s room, and jump straight into the details that matter."
    >
      <section className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 px-1">
          <div className="flex flex-wrap gap-2">
            <Badge className="bg-white/80 text-slate-700 ring-slate-200/80">{sessions.length} upcoming</Badge>
            <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">Player-first flow</Badge>
          </div>
          <div className="inline-flex items-center gap-2 rounded-full bg-white/78 px-4 py-2 text-sm text-slate-600 ring-1 ring-slate-200/80 backdrop-blur">
            <SlidersHorizontal className="size-4 text-emerald-600" />
            Filters next
          </div>
        </div>

        <section>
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
      </section>
    </AppShell>
  );
}
