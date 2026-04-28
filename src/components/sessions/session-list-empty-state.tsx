import { CalendarRange } from 'lucide-react';
import Link from 'next/link';

export function SessionListEmptyState() {
  return (
    <div className="flex flex-col items-center rounded-3xl bg-white px-6 py-14 text-center ring-1 ring-slate-200/70">
      <span className="flex size-14 items-center justify-center rounded-full bg-emerald-50">
        <CalendarRange className="size-6 text-emerald-500" />
      </span>
      <h2 className="mt-5 text-lg font-bold text-slate-950">No sessions yet</h2>
      <p className="mt-2 max-w-xs text-sm leading-6 text-slate-400">
        Sessions will appear here once your organizer schedules them.
      </p>
      <Link
        href="/app/create-session"
        className="mt-6 inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-5 py-2.5 text-sm font-semibold text-white shadow-[0_8px_24px_-10px_rgba(16,185,129,0.7)] transition hover:bg-emerald-400"
      >
        Create a session
      </Link>
    </div>
  );
}
