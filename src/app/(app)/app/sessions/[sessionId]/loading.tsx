export default function SessionDetailLoading() {
  return (
    <div className="min-h-screen animate-pulse">
      {/* Hero block */}
      <div className="h-[40vh] rounded-b-[2rem] bg-slate-700" />

      {/* Content area */}
      <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:px-8">
        {/* Player status card placeholder */}
        <div className="h-40 rounded-[1.75rem] bg-slate-200" />

        {/* Two-column layout */}
        <div className="grid gap-4 2xl:grid-cols-2">
          <div className="space-y-4">
            <div className="h-64 rounded-[1.75rem] bg-slate-200" />
            <div className="h-48 rounded-[1.75rem] bg-slate-200" />
          </div>
          <div className="space-y-4">
            <div className="h-14 rounded-[1.75rem] bg-slate-200" />
            <div className="h-40 rounded-[1.75rem] bg-slate-200" />
          </div>
        </div>
      </div>
    </div>
  );
}
