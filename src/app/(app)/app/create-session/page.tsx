import { redirect } from 'next/navigation';


import { AppShell } from '@/components/app-shell/app-shell';
import { SubmitButton } from '@/components/ui/submit-button';
import { getCurrentUser } from '@/lib/auth/session';
import { getSuggestedSessionDefaults, getVenuesForSelection, initializeLocalAppState } from '@/lib/dev/local-app-store';

import { createSessionAction } from './actions';

function formatDateInput(date: Date) {
  return date.toISOString().slice(0, 10);
}

function formatTimeInput(date: Date) {
  return date.toISOString().slice(11, 16);
}

export default async function CreateSessionPage({ searchParams }: { searchParams?: Promise<{ notice?: string }> }) {
  initializeLocalAppState();
  const user = await getCurrentUser();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;

  if (!user) {
    redirect('/auth/sign-in');
  }

  const defaults = getSuggestedSessionDefaults();
  const venues = getVenuesForSelection();

  return (
    <AppShell title="Create session" subtitle="Set the basics clearly so players can decide fast and show up ready.">
      <section className="space-y-5">
        {notice ? (
          <section className="rounded-[1.75rem] bg-emerald-50 px-5 py-4 text-sm font-medium text-emerald-900 ring-1 ring-emerald-100">
            {notice}
          </section>
        ) : null}

        <section className="rounded-[2.25rem] bg-white/84 p-6 shadow-[0_24px_80px_-44px_rgba(15,23,42,0.32)] ring-1 ring-slate-200/75 backdrop-blur-xl sm:p-8">
          <form action={createSessionAction} className="grid gap-6">
            <section className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <h2 className="text-lg font-semibold text-slate-950">Basics</h2>
                <p className="mt-1 text-sm text-slate-600">Give players the essential details up front.</p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700" htmlFor="title">
                  Session title
                </label>
                <input id="title" name="title" placeholder="Thursday Open Doubles" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="venueId">
                  Venue
                </label>
                <select id="venueId" name="venueId" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none">
                  {venues.map((venue) => (
                    <option key={venue.id} value={venue.id}>
                      {venue.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="sessionType">
                  Session type
                </label>
                <select id="sessionType" name="sessionType" defaultValue="doubles" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none">
                  <option value="doubles">Doubles</option>
                  <option value="singles">Singles</option>
                  <option value="mixed">Mixed</option>
                </select>
              </div>
            </section>

            <section className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <h2 className="text-lg font-semibold text-slate-950">Timing</h2>
                <p className="mt-1 text-sm text-slate-600">Make the date and time unmistakable.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="date">
                  Date
                </label>
                <input id="date" name="date" type="date" defaultValue={formatDateInput(defaults.sessionDate)} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="startTime">
                  Start time
                </label>
                <input id="startTime" name="startTime" type="time" defaultValue={formatTimeInput(defaults.startAt)} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="endTime">
                  End time
                </label>
                <input id="endTime" name="endTime" type="time" defaultValue={formatTimeInput(defaults.endAt)} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>
            </section>

            <section className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <h2 className="text-lg font-semibold text-slate-950">Capacity and waitlist</h2>
                <p className="mt-1 text-sm text-slate-600">Control how full sessions behave once spots run out.</p>
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="maxPlayers">
                  Max players
                </label>
                <input id="maxPlayers" name="maxPlayers" type="number" min={2} defaultValue={8} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div>
                <label className="block text-sm font-medium text-slate-700" htmlFor="courtsBooked">
                  Courts booked
                </label>
                <input id="courtsBooked" name="courtsBooked" type="number" min={1} defaultValue={2} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700" htmlFor="waitlistMode">
                  Waitlist mode
                </label>
                <select id="waitlistMode" name="waitlistMode" defaultValue="auto_confirm" className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none">
                  <option value="auto_confirm">Auto-promote</option>
                  <option value="offer_then_confirm">Offer then confirm</option>
                </select>
              </div>
            </section>

            <section className="grid gap-5 md:grid-cols-2">
              <div className="md:col-span-2">
                <h2 className="text-lg font-semibold text-slate-950">Pricing and notes</h2>
                <p className="mt-1 text-sm text-slate-600">Set expectations before anyone joins.</p>
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700" htmlFor="costPerPlayer">
                  Cost per player
                </label>
                <input id="costPerPlayer" name="costPerPlayer" type="number" min={0} step="1" defaultValue={8} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-slate-700" htmlFor="notes">
                  Notes
                </label>
                <textarea id="notes" name="notes" rows={4} placeholder="Competitive doubles. Bring feather shuttles." className="mt-2 w-full rounded-[1.25rem] bg-slate-50 px-4 py-3 text-sm ring-1 ring-slate-200 outline-none" />
              </div>
            </section>

            <div>
              <SubmitButton
                pendingText="Creating…"
                className="inline-flex h-12 w-full items-center justify-center rounded-full bg-slate-950 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)] transition hover:bg-slate-800"
              >
                Create session
              </SubmitButton>
            </div>
          </form>
        </section>
      </section>
    </AppShell>
  );
}
