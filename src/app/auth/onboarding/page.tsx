import { SubmitButton } from '@/components/ui/submit-button';

import { finishOnboardingAction } from './actions';

export default function OnboardingPage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_30%),linear-gradient(180deg,#f8fbff_0%,#eef4ff_100%)] px-4 py-8 text-slate-950 sm:px-6">
      <div className="mx-auto flex min-h-[calc(100vh-4rem)] max-w-4xl items-center justify-center">
        <section className="w-full rounded-[2.25rem] bg-white/88 p-8 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-10">
          <p className="text-sm font-medium text-emerald-700">Welcome to ShuttleUp</p>
          <h1 className="mt-4 text-4xl font-semibold tracking-[-0.04em] text-slate-950">Set your badminton preferences</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600 sm:text-base">
            Tell ShuttleUp about your skill level and venue account so discovery can feel personal from the start.
          </p>

          <form action={finishOnboardingAction} className="mt-8 grid gap-5 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700" htmlFor="skillLevel">
                Skill level
              </label>
              <select id="skillLevel" name="skillLevel" defaultValue="intermediate" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-1">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="competitive">Competitive</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700" htmlFor="venueAccountName">
                Venue account name
              </label>
              <input
                id="venueAccountName"
                name="venueAccountName"
                placeholder="Your name in CourtReserve / Synergy"
                className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none focus:ring-2 focus:ring-emerald-400 focus:ring-offset-1"
              />
              <p className="mt-1.5 px-1 text-xs text-slate-500">Your name as it appears in CourtReserve / Synergy</p>
            </div>

            <div className="md:col-span-2">
              <SubmitButton
                pendingText="Saving…"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
              >
                Finish setup
              </SubmitButton>
            </div>
          </form>
        </section>
      </div>
    </main>
  );
}
