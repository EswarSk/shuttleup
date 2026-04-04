import { AppShell } from '@/components/app-shell/app-shell';

export default function SessionsPage() {
  return (
    <AppShell
      title="Sessions"
      subtitle="Upcoming sessions, live roster state, waitlists, and player changes will land here next."
    >
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 shadow-sm">
        <h2 className="text-lg font-semibold">Sessions workspace</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          This placeholder page marks the route where the first session list UI will be built. Seeded local data and
          roster-driven cards are next in the backlog.
        </p>
      </section>
    </AppShell>
  );
}
