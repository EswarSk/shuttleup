import Link from 'next/link';

export default function NotFound() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-lg items-center justify-center">
        <div className="w-full rounded-[2.25rem] bg-white/88 p-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-10">
          <p className="text-sm font-medium text-slate-500">404</p>
          <h1 className="mt-4 text-3xl font-semibold tracking-[-0.04em] text-slate-950">Page not found.</h1>
          <p className="mt-4 text-sm leading-7 text-slate-600">
            The page you are looking for does not exist or may have been moved.
          </p>
          <div className="mt-8">
            <Link
              href="/app"
              className="inline-flex h-12 w-full items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
            >
              Back to home
            </Link>
          </div>
        </div>
      </div>
    </main>
  );
}
