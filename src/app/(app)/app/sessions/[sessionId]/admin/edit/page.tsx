import { redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { DateInput } from '@/components/ui/date-input';
import { SubmitButton } from '@/components/ui/submit-button';
import { TimeInput } from '@/components/ui/time-input';
import { internalApiJson } from '@/lib/api/client';
import type { SessionDetail } from '@/lib/data/session-detail';
import { getVenuesForSelection } from '@/lib/dev/local-app-store';
import { getCurrentUserId } from '@/lib/auth/session';

import { updateSessionAction } from './actions';

type SessionDetailJson = Omit<SessionDetail, 'startAt' | 'endAt' | 'sessionDate'> & {
  startAt: string;
  endAt: string;
  sessionDate: string;
};

function toDateValue(iso: string) {
  return iso.slice(0, 10);
}

function toTimeValue(iso: string) {
  return iso.slice(11, 16);
}

const field = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3.5 text-sm text-slate-950 outline-none transition-shadow';
const label = 'block text-sm font-medium text-slate-700';
const picker = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white';

export default async function EditSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams?: Promise<{ notice?: string; noticeType?: string }>;
}) {
  const { sessionId } = await params;
  const currentUserId = await getCurrentUserId();

  if (!currentUserId) {
    redirect('/auth/sign-in');
  }

  let session: SessionDetailJson;
  try {
    const data = await internalApiJson<{ session: SessionDetailJson }>(`/api/sessions/${sessionId}`);
    session = data.session;
  } catch {
    redirect(`/app/sessions/${sessionId}/admin`);
  }

  if (session.createdByUserId !== currentUserId) {
    redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('Only the session creator can edit this session.')}`);
  }

  const venues = getVenuesForSelection();
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;
  const noticeType = resolvedSearchParams?.noticeType;

  const boundAction = updateSessionAction.bind(null, sessionId);

  return (
    <AppShell title="Edit session">
      <div className="mx-auto max-w-2xl space-y-5">
        {notice ? (
          <div
            className={`rounded-xl px-4 py-3 text-sm font-medium ring-1 ${
              noticeType === 'error'
                ? 'bg-rose-50 text-rose-900 ring-rose-100'
                : 'bg-emerald-50 text-emerald-900 ring-emerald-100'
            }`}
          >
            {notice}
          </div>
        ) : null}

        <form action={boundAction} className="space-y-5">
          <div className="rounded-2xl bg-white border border-slate-100">

            {/* What */}
            <div className="px-6 pt-6 pb-5">
              <div className="mb-5">
                <label className={label} htmlFor="title">Session title</label>
                <input
                  id="title"
                  name="title"
                  defaultValue={session.title}
                  placeholder="Thursday Open Doubles"
                  className={field}
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="venueId">Venue</label>
                  <select id="venueId" name="venueId" defaultValue={session.venueId ?? ''} className={field}>
                    <option value="">No venue</option>
                    {venues.map((venue) => (
                      <option key={venue.id} value={venue.id}>{venue.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className={label} htmlFor="sessionType">Format</label>
                  <select id="sessionType" name="sessionType" defaultValue={session.sessionType} className={field}>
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
                  <DateInput name="date" defaultValue={toDateValue(session.startAt)} className={picker} />
                </div>
                <div>
                  <label className={label}>Start</label>
                  <TimeInput name="startTime" defaultValue={toTimeValue(session.startAt)} className={picker} />
                </div>
                <div>
                  <label className={label}>End</label>
                  <TimeInput name="endTime" defaultValue={toTimeValue(session.endAt)} className={picker} />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Capacity */}
            <div className="px-6 py-5">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={label} htmlFor="maxPlayers">Max players</label>
                  <input id="maxPlayers" name="maxPlayers" type="number" min={2} defaultValue={session.maxPlayers} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="courtsBooked">Courts</label>
                  <input id="courtsBooked" name="courtsBooked" type="number" min={1} defaultValue={session.courtsBooked} className={field} />
                </div>
                <div className="col-span-2">
                  <label className={label} htmlFor="waitlistMode">Waitlist</label>
                  <select id="waitlistMode" name="waitlistMode" defaultValue={session.waitlistMode} className={field}>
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
                  <input id="costPerPlayer" name="costPerPlayer" type="number" min={0} step="1" defaultValue={session.costPerPlayer} className={field} />
                </div>
                <div>
                  <label className={label} htmlFor="paymentRecipientName">Zelle name</label>
                  <input id="paymentRecipientName" name="paymentRecipientName" defaultValue={session.paymentRecipientName ?? ''} placeholder="e.g. Eswar V" className={field} />
                </div>
                <div className="col-span-2">
                  <label className={label} htmlFor="paymentRecipientZelle">Zelle phone or email</label>
                  <input id="paymentRecipientZelle" name="paymentRecipientZelle" defaultValue={session.paymentRecipientZelle ?? ''} placeholder="+14085550000 or you@example.com" className={field} />
                </div>
              </div>
            </div>

            <div className="h-px bg-slate-100" />

            {/* Notes */}
            <div className="px-6 pb-6 pt-5">
              <label className={label} htmlFor="notes">
                Notes <span className="text-slate-400 font-normal">(optional)</span>
              </label>
              <textarea
                id="notes"
                name="notes"
                rows={3}
                defaultValue={session.notes ?? ''}
                placeholder="Competitive doubles. Bring feather shuttles."
                className="mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-3.5 py-3 text-sm text-slate-950 outline-none transition-shadow"
              />
            </div>

          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <SubmitButton
              pendingText="Saving…"
              className="inline-flex h-12 flex-1 items-center justify-center rounded-xl bg-emerald-500 text-sm font-semibold text-white shadow-[0_4px_20px_rgba(16,185,129,0.4)] transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              Save changes
            </SubmitButton>
            <a
              href={`/app/sessions/${sessionId}/admin`}
              className="inline-flex h-12 flex-1 items-center justify-center rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-700 transition hover:bg-slate-50 active:scale-[0.98]"
            >
              Cancel
            </a>
          </div>
        </form>
      </div>
    </AppShell>
  );
}
