import Link from 'next/link';

import { signUpAction } from './actions';

export default function SignUpPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-5xl items-center justify-center">
        <div className="grid w-full gap-6 lg:grid-cols-[1.05fr_0.95fr]">
          <section className="rounded-[2.6rem] bg-white/88 p-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-10">
            <h1 className="text-3xl font-semibold tracking-[-0.04em] text-slate-950">Create your account</h1>
            <p className="mt-3 text-sm leading-7 text-slate-600">
              Join ShuttleUp to discover sessions that match your level, location, and playing style.
            </p>

            <form action={signUpAction} className="mt-8 space-y-5">
              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="fullName">
                  Full name
                </label>
                <input id="fullName" name="fullName" placeholder="Your name" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="email">
                  Email
                </label>
                <input id="email" name="email" type="email" placeholder="you@example.com" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="skillLevel">
                  Skill level
                </label>
                <select id="skillLevel" name="skillLevel" defaultValue="intermediate" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none">
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                  <option value="competitive">Competitive</option>
                </select>
              </div>

              <button type="submit" className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(16,185,129,0.85)] transition hover:bg-emerald-400">
                Create account
              </button>
            </form>

            <p className="mt-6 text-sm text-slate-600">
              Already have an account?{' '}
              <Link href="/auth/sign-in" className="font-semibold text-emerald-700">
                Sign in
              </Link>
            </p>
          </section>

          <section className="rounded-[2.8rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_45%,#0f766e_100%)] p-8 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.85)] sm:p-10">
            <p className="text-sm font-medium text-emerald-200">Why ShuttleUp</p>
            <h2 className="mt-4 text-4xl font-semibold tracking-[-0.04em]">Less coordination. More badminton.</h2>
            <ul className="mt-6 space-y-4 text-sm leading-7 text-slate-200 sm:text-base">
              <li>• Find the right runs for your level</li>
              <li>• See who’s already in before you join</li>
              <li>• Avoid messy RSVP chains in chat groups</li>
            </ul>
          </section>
        </div>
      </div>
    </main>
  );
}
