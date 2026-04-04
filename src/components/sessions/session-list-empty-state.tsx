export function SessionListEmptyState() {
  return (
    <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 shadow-sm">
      <h2 className="text-lg font-semibold">No sessions yet</h2>
      <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
        Run the local data workflow to seed demo sessions, then this page will show real upcoming badminton games.
      </p>
    </section>
  );
}
