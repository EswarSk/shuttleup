'use client';

import Link from 'next/link';

export default function GlobalError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center">
        <div className="w-full rounded-[2.25rem] bg-white/88 p-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-10">
          <p className="text-sm font-medium text-rose-600">Error</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950">Something went wrong.</h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            An unexpected error occurred. You can try again or return to the home screen.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={reset}
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
            >
              Try again
            </button>
            <Link
              href="/app"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-full bg-slate-100 text-sm font-semibold text-slate-950 transition hover:bg-slate-200"
            >
              Go home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
