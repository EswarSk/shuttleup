import { AppShell } from '@/components/app-shell/app-shell';

export default function AppHomePage() {
  return (
    <AppShell
      title="Home"
      subtitle="Your local ShuttleUp workspace. This shell is the foundation for schedules, roster management, and player flows."
    >
      <section className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Today&apos;s focus</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Build the local app shell, seed realistic badminton data, then wire the roster engine into session screens.
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Roster engine</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Waitlist-aware join, cancel, promotion, and event logging are already implemented underneath.
          </p>
        </article>
        <article className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold">Next build target</h2>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            A real sessions list and detail screen so the product starts feeling tangible instead of architectural.
          </p>
        </article>
      </section>
    </AppShell>
  );
}
