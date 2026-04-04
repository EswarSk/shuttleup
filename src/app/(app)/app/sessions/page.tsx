import { AppShell } from '@/components/app-shell/app-shell';
import { SessionListEmptyState } from '@/components/sessions/session-list-empty-state';
import { SessionSummaryCard } from '@/components/sessions/session-summary-card';
import { getSessionSummaries } from '@/lib/data/session-list';

export default function SessionsPage() {
  const sessions = getSessionSummaries();

  return (
    <AppShell
      title="Sessions"
      subtitle="Upcoming sessions, live roster state, waitlists, and player changes for the seeded local ShuttleUp workspace."
    >
      {sessions.length === 0 ? (
        <SessionListEmptyState />
      ) : (
        <section className="grid gap-4 xl:grid-cols-2">
          {sessions.map((session) => (
            <SessionSummaryCard key={session.id} session={session} />
          ))}
        </section>
      )}
    </AppShell>
  );
}
