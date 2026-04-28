'use client';

import { Check, CheckCircle2, Clock3, Copy } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';

type PaymentStatus = 'pending' | 'sent' | 'confirmed';

type PlayerStatusCardProps = {
  sessionId: string;
  participantStatus: 'confirmed' | 'waitlisted' | 'promoted_pending';
  waitlistPosition?: number | null;
  offerExpiresAt?: number | null;
  paymentStatus: PaymentStatus;
  paymentAmountCents: number;
  recipientName: string;
  recipientZelle: string;
  onMarkSent: () => Promise<void>;
  onCancel: () => Promise<void>;
  isActionPending?: boolean;
};

function useCountdown(expiresAt: number | null | undefined) {
  const [secondsLeft, setSecondsLeft] = useState<number>(0);

  useEffect(() => {
    if (!expiresAt) return;
    const tick = () => setSecondsLeft(Math.max(0, expiresAt - Math.floor(Date.now() / 1000)));
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return secondsLeft;
}

function formatCountdown(s: number) {
  return `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, '0')}`;
}

function StatusPill({ participantStatus, waitlistPosition, offerExpiresAt }: {
  participantStatus: PlayerStatusCardProps['participantStatus'];
  waitlistPosition?: number | null;
  offerExpiresAt?: number | null;
}) {
  const secondsLeft = useCountdown(participantStatus === 'promoted_pending' ? offerExpiresAt : null);

  if (participantStatus === 'confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500 px-3 py-1 text-xs font-semibold text-white">
        <CheckCircle2 className="size-3.5" />
        Confirmed
      </span>
    );
  }
  if (participantStatus === 'promoted_pending') {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-blue-500 px-3 py-1 text-xs font-semibold text-white tabular-nums">
        <Clock3 className="size-3.5" />
        Seat offer · {formatCountdown(secondsLeft)}
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800">
      #{waitlistPosition ?? '–'} on waitlist
    </span>
  );
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard not available
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-200"
    >
      {copied ? <Check className="size-3 text-emerald-600" /> : <Copy className="size-3" />}
      {copied ? 'Copied' : 'Copy'}
    </button>
  );
}

function PaymentSteps({
  paymentStatus,
  paymentAmountCents,
  recipientName,
  recipientZelle,
  onMarkSent,
}: {
  paymentStatus: PaymentStatus;
  paymentAmountCents: number;
  recipientName: string;
  recipientZelle: string;
  onMarkSent: () => Promise<void>;
}) {
  const [loading, setLoading] = useState(false);
  const amount = Math.round(paymentAmountCents / 100);

  const step1Done = paymentStatus === 'sent' || paymentStatus === 'confirmed';
  const step2Done = paymentStatus === 'confirmed';
  const step3Done = paymentStatus === 'confirmed';

  const handleMarkSent = async () => {
    setLoading(true);
    try { await onMarkSent(); } finally { setLoading(false); }
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-100 bg-white">
      {/* Amount hero */}
      <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3.5">
        <div>
          <span className="text-2xl font-bold tabular-nums text-slate-950">${amount}</span>
          <span className="ml-2 text-sm text-slate-500">due to {recipientName}</span>
        </div>
        {paymentStatus === 'confirmed' && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
            <CheckCircle2 className="size-3.5" /> Paid
          </span>
        )}
      </div>

      {/* Steps */}
      <div className="divide-y divide-slate-100">
        {/* Step 1 */}
        <div className="flex items-start gap-3.5 px-4 py-3.5">
          <div className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${step1Done ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
            {step1Done ? <Check className="size-3" /> : '1'}
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${step1Done ? 'text-slate-400 line-through' : 'text-slate-950'}`}>
              Send ${amount} via Zelle
            </p>
            {!step1Done && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <code className="rounded-lg bg-slate-50 px-2.5 py-1 font-mono text-[13px] font-semibold text-slate-800 ring-1 ring-slate-200">
                  {recipientZelle}
                </code>
                <CopyButton text={recipientZelle} />
              </div>
            )}
          </div>
        </div>

        {/* Step 2 */}
        <div className="flex items-start gap-3.5 px-4 py-3.5">
          <div className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${step2Done ? 'bg-emerald-500 text-white' : paymentStatus === 'sent' ? 'bg-amber-400 text-white' : 'bg-slate-100 text-slate-400'}`}>
            {step2Done ? <Check className="size-3" /> : '2'}
          </div>
          <div className="min-w-0 flex-1">
            <p className={`text-sm font-semibold ${step2Done ? 'text-slate-400 line-through' : step1Done ? 'text-amber-700' : 'text-slate-400'}`}>
              {paymentStatus === 'sent' ? 'Sent — waiting for confirmation' : 'Mark as sent'}
            </p>
            {paymentStatus === 'pending' && (
              <button
                type="button"
                disabled={loading}
                onClick={handleMarkSent}
                className="mt-2 inline-flex h-8 items-center gap-1.5 rounded-full bg-emerald-500 px-4 text-[13px] font-semibold text-white shadow-[0_4px_14px_-6px_rgba(16,185,129,0.8)] transition hover:bg-emerald-400 disabled:opacity-50"
              >
                {loading ? 'Saving…' : 'I sent it ✓'}
              </button>
            )}
          </div>
        </div>

        {/* Step 3 */}
        <div className="flex items-start gap-3.5 px-4 py-3.5">
          <div className={`mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full text-[10px] font-bold ${step3Done ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-400'}`}>
            {step3Done ? <Check className="size-3" /> : '3'}
          </div>
          <p className={`text-sm font-semibold ${step3Done ? 'text-emerald-700' : 'text-slate-400'}`}>
            {step3Done ? 'Organizer confirmed your payment' : 'Organizer confirms'}
          </p>
        </div>
      </div>
    </div>
  );
}

export function PlayerStatusCard({
  sessionId: _sessionId,
  participantStatus,
  waitlistPosition,
  offerExpiresAt,
  paymentStatus,
  paymentAmountCents,
  recipientName,
  recipientZelle,
  onMarkSent,
  onCancel,
  isActionPending = false,
}: PlayerStatusCardProps) {
  const [showCancelDialog, setShowCancelDialog] = useState(false);
  const [cancelLoading, setCancelLoading] = useState(false);
  const dialogRef = useRef<HTMLDialogElement>(null);

  useEffect(() => {
    if (showCancelDialog) dialogRef.current?.showModal();
    else dialogRef.current?.close();
  }, [showCancelDialog]);

  const handleCancel = async () => {
    setCancelLoading(true);
    try { await onCancel(); }
    finally { setCancelLoading(false); setShowCancelDialog(false); }
  };

  const canCancel = participantStatus === 'confirmed' || participantStatus === 'waitlisted';

  return (
    <>
      <div className="overflow-hidden rounded-2xl bg-white border border-slate-100">
        {/* Status header */}
        <div className="flex items-center justify-between px-5 py-4">
          <p className="text-sm font-semibold text-slate-700">Your status</p>
          <StatusPill
            participantStatus={participantStatus}
            waitlistPosition={waitlistPosition}
            offerExpiresAt={offerExpiresAt}
          />
        </div>

        {/* Payment steps */}
        {paymentAmountCents > 0 && (
          <div className="border-t border-slate-100 px-4 pb-4 pt-3">
            <PaymentSteps
              paymentStatus={paymentStatus}
              paymentAmountCents={paymentAmountCents}
              recipientName={recipientName}
              recipientZelle={recipientZelle}
              onMarkSent={onMarkSent}
            />
          </div>
        )}

        {/* Cancel */}
        {canCancel && (
          <div className="border-t border-slate-100 px-5 py-3">
            <button
              type="button"
              onClick={() => setShowCancelDialog(true)}
              disabled={isActionPending}
              className="w-full rounded-full py-2 text-[13px] font-medium text-slate-400 transition hover:text-rose-600 disabled:opacity-40"
            >
              {participantStatus === 'waitlisted' ? 'Leave waitlist' : 'Cancel participation'}
            </button>
          </div>
        )}
      </div>

      <dialog
        ref={dialogRef}
        className="m-auto w-full max-w-sm rounded-3xl bg-white p-6 shadow-2xl backdrop:bg-slate-950/60"
        onClose={() => setShowCancelDialog(false)}
      >
        <h2 className="text-base font-bold text-slate-950">
          {participantStatus === 'waitlisted' ? 'Leave the waitlist?' : 'Cancel your spot?'}
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {participantStatus === 'waitlisted'
            ? 'You will lose your position. You can rejoin at the back of the queue.'
            : 'Your spot will be released. The next player on the waitlist gets the offer immediately.'}
        </p>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <Button variant="outline" onClick={() => setShowCancelDialog(false)} className="w-full">
            Keep spot
          </Button>
          <Button variant="destructive" disabled={cancelLoading} onClick={handleCancel} className="w-full">
            {cancelLoading ? 'Cancelling…' : 'Yes, cancel'}
          </Button>
        </div>
      </dialog>
    </>
  );
}
