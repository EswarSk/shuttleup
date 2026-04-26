export function SessionListSkeleton() {
  return (
    <section className="grid gap-4 xl:grid-cols-2">
      {Array.from({ length: 4 }).map((_, index) => (
        <div key={index} className="animate-pulse rounded-[1.75rem] bg-white/72 p-6 shadow-sm ring-1 ring-slate-200/70">
          <div className="h-6 w-28 rounded-full bg-emerald-100" />
          <div className="mt-4 h-8 w-2/3 rounded-2xl bg-slate-200" />
          <div className="mt-3 h-4 w-full rounded bg-slate-100" />
          <div className="mt-6 grid gap-3 md:grid-cols-3">
            <div className="h-24 rounded-[1.25rem] bg-slate-100" />
            <div className="h-24 rounded-[1.25rem] bg-slate-100" />
            <div className="h-24 rounded-[1.25rem] bg-slate-100" />
          </div>
        </div>
      ))}
    </section>
  );
}
