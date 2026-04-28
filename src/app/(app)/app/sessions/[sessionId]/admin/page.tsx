import { Pencil, Users } from 'lucide-react';
import { notFound, redirect } from 'next/navigation';

import { AppShell } from '@/components/app-shell/app-shell';
import { internalApiFetch, internalApiJson } from '@/lib/api/client';
import type { SessionAdminResponse, SessionPaymentResponse } from '@/lib/api/types';
import { getCurrentUserId } from '@/lib/auth/session';

import { AdminGuestRow, AdminParticipantRow } from './admin-actions';

export default async function AdminSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams?: Promise<{ notice?: string }>;
}) {
  const { sessionId } = await params;
  const currentUserId = await getCurrentUserId();

  if (!currentUserId) {
    redirect('/auth/sign-in');
  }

  const adminResponse = await internalApiFetch(`/api/sessions/${sessionId}/admin`);
  const sessionResponse = await internalApiFetch(`/api/sessions/${sessionId}`);

  if (adminResponse.status === 404) {
    notFound();
  }

  if (adminResponse.status === 403) {
    redirect(`/app/sessions/${sessionId}?notice=${encodeURIComponent('You do not have admin access to this session.')}`);
  }

  if (!adminResponse.ok) {
    throw new Error('Unable to load admin data');
  }

  const adminData = (await adminResponse.json()) as SessionAdminResponse;
  const sessionData = sessionResponse.ok ? (await sessionResponse.json()) as { session: { createdByUserId: string | null } } : null;
  const isAdmin = sessionData?.session?.createdByUserId === currentUserId;

  let paymentData: SessionPaymentResponse | null = null;
  try {
    paymentData = await internalApiJson<SessionPaymentResponse>(`/api/sessions/${sessionId}/payment`);
  } catch {
    // Payment data optional — session may be free
  }

  const paymentAmountDollars = paymentData ? Math.round(paymentData.payment_amount_cents / 100) : 0;
  const recipientZelle = paymentData?.payment_recipient_zelle ?? '';
  const sessionLabel = 'this session';

  const pendingCount = adminData.payment_breakdown.pending;
  const sentCount = adminData.payment_breakdown.sent;
  const resolvedSearchParams = searchParams ? await searchParams : undefined;
  const notice = resolvedSearchParams?.notice;

  return (
    <AppShell
      title="Session Admin"
      subtitle="Manage participants, track payments, and keep the session running smoothly."
    >
      <section className="space-y-5">
        {notice ? (
          <div className="rounded-xl px-4 py-3 text-sm font-medium ring-1 bg-emerald-50 text-emerald-900 ring-emerald-100">
            {notice}
          </div>
        ) : null}

        {/* Edit session button — admin only */}
        {isAdmin && (
          <a
            href={`/app/sessions/${sessionId}/admin/edit`}
            className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-5 py-3.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 active:scale-[0.98]"
          >
            <Pencil className="size-4 text-slate-500" />
            Edit session details
          </a>
        )}

        {/* Stats row */}
        <div className="grid grid-cols-3 gap-3">
          <div className="rounded-[1.75rem] bg-white p-4 text-center shadow-[0_16px_48px_-28px_rgba(15,23,42,0.24)] ring-1 ring-slate-200">
            <p className="text-2xl font-bold text-emerald-600">{adminData.total_confirmed}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">Confirmed</p>
          </div>
          <div className="rounded-[1.75rem] bg-white p-4 text-center shadow-[0_16px_48px_-28px_rgba(15,23,42,0.24)] ring-1 ring-slate-200">
            <p className="text-2xl font-bold text-amber-600">{adminData.total_waitlisted}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">Waitlisted</p>
          </div>
          <div className="rounded-[1.75rem] bg-white p-4 text-center shadow-[0_16px_48px_-28px_rgba(15,23,42,0.24)] ring-1 ring-slate-200">
            <p className="text-2xl font-bold text-rose-600">{pendingCount}</p>
            <p className="mt-1 text-xs font-medium text-slate-500">Payment pending</p>
          </div>
        </div>

        {/* Payment summary */}
        {sentCount > 0 && (
          <div className="rounded-[1.75rem] bg-amber-50 px-5 py-4 text-sm text-amber-800 ring-1 ring-amber-100">
            <span className="font-semibold">{sentCount} player{sentCount !== 1 ? 's have' : ' has'} marked payment sent</span> — tap &ldquo;✅ Confirm Payment&rdquo; to verify.
          </div>
        )}

        {/* Participant list */}
        <section className="rounded-[2.25rem] bg-white px-5 py-5 ring-1 ring-slate-200 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.26)]">
          <div className="flex items-center gap-3">
            <div className="flex size-10 items-center justify-center rounded-full bg-slate-100">
              <Users className="size-4 text-slate-700" />
            </div>
            <h3 className="text-lg font-semibold text-slate-950">
              Players ({adminData.participants.length + adminData.guests.length})
            </h3>
          </div>

          {adminData.participants.length === 0 && adminData.guests.length === 0 ? (
            <div className="mt-4 rounded-[1.25rem] bg-slate-50 p-5 text-sm text-slate-500">
              No participants yet.
            </div>
          ) : (
            <ul className="mt-4 space-y-3">
              {adminData.participants.map((participant) => (
                <AdminParticipantRow
                  key={participant.id}
                  participant={participant}
                  sessionId={sessionId}
                  sessionLabel={sessionLabel}
                  paymentAmountDollars={paymentAmountDollars}
                  recipientZelle={recipientZelle}
                />
              ))}
            </ul>
          )}
        </section>

        {/* Guests section */}
        {adminData.guests.length > 0 && (
          <section className="rounded-[2.25rem] bg-white px-5 py-5 ring-1 ring-slate-200 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.26)]">
            <div className="flex items-center gap-3">
              <div className="flex size-10 items-center justify-center rounded-full bg-slate-100">
                <Users className="size-4 text-slate-700" />
              </div>
              <h3 className="text-lg font-semibold text-slate-950">
                Guests ({adminData.guests.length})
              </h3>
            </div>

            <ul className="mt-4 space-y-3">
              {adminData.guests.map((guest) => (
                <AdminGuestRow
                  key={guest.id}
                  guest={guest}
                  sessionLabel={sessionLabel}
                  paymentAmountDollars={paymentAmountDollars}
                  recipientZelle={recipientZelle}
                />
              ))}
            </ul>
          </section>
        )}
      </section>
    </AppShell>
  );
}
