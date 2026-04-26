import Link from 'next/link';

export default function SignUpPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[2.25rem] bg-white/88 p-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-10">
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">Create your account</h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Sign-up is coming soon. Use your invite credentials to sign in.
            </p>

            <div className="mt-8">
              <Link
                href="/auth/sign-in"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
              >
                Sign in instead
              </Link>
            </div>
          </section>

          <section className="rounded-[2.25rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_45%,#0f766e_100%)] p-8 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.85)] sm:p-10">
            <p className="text-sm font-medium text-emerald-200">Why ShuttleUp</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em]">Less coordination. More badminton.</h2>
            <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-200 sm:text-base">
              <li>• Find the right runs for your level</li>
              <li>• See who&apos;s already in before you join</li>
              <li>• Avoid messy RSVP chains in chat groups</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
