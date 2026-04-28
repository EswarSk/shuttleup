import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { DateInput } from '@/components/ui/date-input';
import { SubmitButton } from '@/components/ui/submit-button';
import { TimeInput } from '@/components/ui/time-input';
import { getCurrentUser } from '@/lib/auth/session';
import { getSuggestedSessionDefaults, getVenuesForSelection, initializeLocalAppState } from '@/lib/dev/local-app-store';

import { createSessionAction } from './actions';

function toDateValue(date: Date) {
  return date.toISOString().slice(0, 10);
}

function toTimeValue(date: Date) {
  return date.toISOString().slice(11, 16);
}

const field = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-950 outline-none transition-shadow';
const label = 'block text-sm font-medium text-slate-700';
const picker = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white';

export default async function CreateSessionPage({ searchParams }: { searchParams?: Promise<{ notice?: string; noticeType?: string }> }) {
  initializeLocalAppState();
  const user = await getCurrentUser();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const noticeType = resolvedSearchParams?.noticeType;

  if (!user) {
    redirect('/auth/sign-in');
  }

  const defaults = getSuggestedSessionDefaults();
  const venues = getVenuesForSelection();

  return (
    <AppShell title="New session">
      <div className="mx-auto max-w-2xl space-y-5">
        {notice ? (
          <div className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 ${noticeType === 'error' ? 'bg-rose-50 text-rose-900 ring-rose-100' : 'bg-emerald-50 text-emerald-900 ring-emerald-100'}`}>
            {notice}
          </div>
        ) : null}

        <form action={createSessionAction} className="space-y-5">
          <div className="rounded-2xl bg-white border border-slate-100">

            {/* What */}
            <div className="px-6 pt-6 pb-5">
              <div className="mb-5">
                <label className={label} htmlFor="title">Session title</label>
                <input
                  id="title"
                  name="title"
                  placeholder="Thursday Open Doubles"
                  className={field}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="venueId">Venue</label>
                  <select id="venueId" name="venueId" className={field}>
                    {venues.map((venue) => (
                      <option key={venue.id} value={venue.id}>{venue.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="sessionType">Format</label>
                  <select id="sessionType" name="sessionType" defaultValue="doubles" className={field}>
                    <option value="doubles">Doubles</option>
                    <option value="singles">Singles</option>
                    <option value="mixed">Mixed</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* When */}
            <div className="px-6 py-5">
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className={label}>Date</label>
                  <DateInput name="date" defaultValue={toDateValue(defaults.sessionDate)} className={picker} />
                </div>
                <div>
                  <label className={label}>Start</label>
                  <TimeInput name="startTime" defaultValue={toTimeValue(defaults.startAt)} className={picker} />
                </div>
                <div>
                  <label className={label}>End</label>
                  <TimeInput name="endTime" defaultValue={toTimeValue(defaults.endAt)} className={picker} />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Capacity */}
            <div className="px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="maxPlayers">Max players</label>
                  <input id="maxPlayers" name="maxPlayers" type="number" min={2} defaultValue={8} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="courtsBooked">Courts</label>
                  <input id="courtsBooked" name="courtsBooked" type="number" min={1} defaultValue={2} className={field} />
                </div>
                <div className="col-span-2">
                  <label className={label} htmlFor="waitlistMode">Waitlist</label>
                  <select id="waitlistMode" name="waitlistMode" defaultValue="auto_confirm" className={field}>
                    <option value="auto_confirm">Auto-promote from waitlist</option>
                    <option value="offer_then_confirm">Offer then confirm</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Pricing */}
            <div className="px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="costPerPlayer">Cost per player ($)</label>
                  <input id="costPerPlayer" name="costPerPlayer" type="number" min={0} step="1" defaultValue={8} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="paymentRecipientName">Zelle name</label>
                  <input id="paymentRecipientName" name="paymentRecipientName" placeholder="e.g. Eswar V" className={field} />
                </div>
                <div className="col-span-2">
                  <label className={label} htmlFor="paymentRecipientZelle">Zelle phone or email</label>
                  <input id="paymentRecipientZelle" name="paymentRecipientZelle" placeholder="+14085550000 or you@example.com" className={field} />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Notes */}
            <div className="px-6 pb-6 pt-5">
              <label className={label} htmlFor="notes">Notes <span className="text-slate-400 font-normal">(optional)</span></label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                placeholder="Competitive doubles. Bring feather shuttles."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-950 outline-none transition-shadow"
              />
            </div>

          </div>

          <SubmitButton
            pendingText="Creating…"
            className="inline-flex h-12 w-full items-center justify-center rounded-xl bg-emerald-500 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(16,185,129,0.4)] transition hover:bg-emerald-400 active:scale-[0.98]"
          >
            Create session
          </SubmitButton>
        </form>
      </div>
    </AppShell>
  );
}
