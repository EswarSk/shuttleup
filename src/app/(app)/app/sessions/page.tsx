import { AppShell } from '@/components/app-shell/app-shell';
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
        <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 shadow-sm">
          <h2 className="text-lg font-semibold">No sessions yet</h2>
          <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
            Run the local data workflow to seed demo sessions, then this page will show real upcoming badminton games.
          </p>
        </section>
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
