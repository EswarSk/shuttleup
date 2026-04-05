import Link from 'next/link';

import { seedCredentials } from '@/lib/dev/seed-data';

import { signInAction } from './actions';


export default async function SignInPage({ searchParams }: { searchParams?: Promise<{ notice?: string }> }) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;

  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[0.95fr_1.05fr]">
          <section className="rounded-[2.8rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_45%,#0f766e_100%)] p-8 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.85)] sm:p-10">
            <p className="text-sm font-medium text-emerald-200">ShuttleUp</p>
            <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em]">Get back to the game.</h1>
            <p className="mt-4 text-sm leading-7 text-slate-200 sm:text-base">
              Sign in to discover sessions, lock your spot, and keep badminton coordination out of chaotic group chats.
            </p>
          </section>

          <section className="rounded-[2.6rem] bg-white/88 p-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-10">
            <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Sign in</h2>
            <p className="mt-2 text-sm leading-7 text-slate-600">Use a test account now. This auth boundary is designed to be swappable with a real provider later.</p>

            {notice ? (
              <section className="mt-4 rounded-[1.4rem] bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-900 ring-1 ring-emerald-100">
                {notice}
              </section>
            ) : null}

            <form action={signInAction} className="mt-8 space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="email">
                  Email
                </label>
                <input id="email" name="email" type="email" placeholder="eswara@local.test" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm text-slate-950 ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="password">
                  Password
                </label>
                <input id="password" name="password" type="password" placeholder="password123" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm text-slate-950 ring-1 ring-slate-200 outline-none" />
              </div>

              <button
                type="submit"
                className="mt-4 inline-flex h-12 w-full items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
              >
                Continue
              </button>
            </form>

            <section className="mt-6 rounded-[1.8rem] bg-slate-50/90 p-4 ring-1 ring-slate-200/80">
              <p className="text-sm font-semibold text-slate-950">Test accounts</p>
              <ul className="mt-3 space-y-2 text-sm text-slate-600">
                {seedCredentials.map((credential) => (
                  <li key={credential.email}>
                    <span className="font-medium text-slate-900">{credential.email}</span> · {credential.password}
                  </li>
                ))}
              </ul>
            </section>

            <p className="mt-6 text-sm text-slate-600">
              Need an account?{' '}
              <Link href="/auth/sign-up" className="font-semibold text-emerald-700">
                View test mode details
              </Link>
            </p>
          </section>
        </div>
      </div>
    </main>
  );
}
