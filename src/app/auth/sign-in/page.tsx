import Link from 'next/link';

import { SubmitButton } from '@/components/ui/submit-button';

import { signInAction } from './actions';


export default async function SignInPage({ searchParams }: { searchParams?: Promise<{ notice?: string; noticeType?: string; next?: string }> }) {
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const noticeType = resolvedSearchParams?.noticeType;
  const next = resolvedSearchParams?.next ?? '';

  return (
    <main className="min-h-screen bg-[#f5f5f7] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl items-center justify-center">
        <div className="grid w-full gap-4 lg:grid-cols-[1fr_1fr]">

          {/* Hero panel */}
          <div className="overflow-hidden rounded-2xl bg-[linear-gradient(135deg,#0f172a_0%,#1a2744_55%,#0f766e_100%)] p-8 text-white shadow-[0_4px_24px_rgba(15,23,42,0.25)] sm:p-10">
            <div className="flex size-9 items-center justify-center rounded-xl bg-white/15 text-[13px] font-black text-white">
              S
            </div>
            <p className="mt-6 text-[11px] font-semibold uppercase tracking-widest text-emerald-300">ShuttleUp</p>
            <h1 className="mt-3 text-3xl font-bold leading-tight tracking-tight sm:text-4xl">
              Get back<br />to the game.
            </h1>
            <p className="mt-4 text-sm leading-7 text-slate-300 sm:text-base">
              Discover sessions, lock your spot, and keep badminton coordination out of chaotic group chats.
            </p>
          </div>

          {/* Form panel */}
          <div className="rounded-2xl bg-white p-8 shadow-[0_2px_8px_rgba(0,0,0,0.07)] sm:p-10">
            <h2 className="text-2xl font-bold tracking-tight text-slate-950">Sign in</h2>
            <p className="mt-1 text-sm text-slate-500">Welcome back to ShuttleUp.</p>

            {notice ? (
              <div className={`mt-4 rounded-xl px-4 py-3 text-sm font-medium ring-1 ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
                {notice}
              </div>
            ) : null}

            <form action={signInAction} className="mt-7 space-y-4">
              <input type="hidden" name="next" value={next} />

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400" htmlFor="email">
                  Email
                </label>
                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  className="mt-2 h-11 w-full rounded-xl bg-slate-50 px-3.5 text-sm text-slate-950 outline-none border border-slate-200 outline-none transition-shadow"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wide text-slate-400" htmlFor="password">
                  Password
                </label>
                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete="current-password"
                  className="mt-2 h-11 w-full rounded-xl bg-slate-50 px-3.5 text-sm text-slate-950 outline-none border border-slate-200 outline-none transition-shadow"
                />
              </div>

              <SubmitButton
                pendingText="Signing in…"
                className="mt-2 inline-flex h-11 w-full items-center justify-center rounded-xl bg-slate-950 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Continue
              </SubmitButton>
            </form>

            <p className="mt-6 text-sm text-slate-500">
              Need an account?{' '}
              <Link href="/auth/sign-up" className="font-semibold text-emerald-600 hover:text-emerald-700">
                Sign up
              </Link>
            </p>
          </div>

        </div>
      </div>
    </main>
  );
}
