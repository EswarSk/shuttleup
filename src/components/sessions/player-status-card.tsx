'use client';

import { CheckCircle, Clock3, XCircle } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

type PaymentStatus = 'pending' | 'sent' | 'confirmed';

type PlayerStatusCardProps = {
  sessionId: string;
  participantStatus: 'confirmed' | 'waitlisted' | 'promoted_pending';
  waitlistPosition?: number | null;
  offerExpiresAt?: number | null; // unix epoch seconds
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

    const tick = () => {
      const now = Math.floor(Date.now() / 1000);
      setSecondsLeft(Math.max(0, expiresAt - now));
    };

    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [expiresAt]);

  return secondsLeft;
}

function formatCountdown(seconds: number) {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

function StatusBadge({
  status,
  waitlistPosition,
  offerExpiresAt,
}: {
  status: PlayerStatusCardProps['participantStatus'];
  waitlistPosition?: number | null;
  offerExpiresAt?: number | null;
}) {
  const secondsLeft = useCountdown(status === 'promoted_pending' ? offerExpiresAt : null);

  if (status === 'confirmed') {
    return <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">Confirmed</Badge>;
  }

  if (status === 'promoted_pending') {
    return (
      <Badge className="bg-blue-50 text-blue-700 ring-blue-100">
        Offer — expires in {formatCountdown(secondsLeft)}
      </Badge>
    );
  }

  // waitlisted
  return (
    <Badge className="bg-amber-50 text-amber-700 ring-amber-100">
      {waitlistPosition ? `Waitlisted #${waitlistPosition} in queue` : 'Waitlisted'}
    </Badge>
  );
}

function PaymentSection({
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
  const amountDollars = (paymentAmountCents / 100).toFixed(0);

  if (paymentStatus === 'confirmed') {
    return (
      <div className="flex items-center gap-2 rounded-[1.25rem] bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800 ring-1 ring-emerald-100">
        <CheckCircle className="size-4 shrink-0 text-emerald-600" />
        Payment confirmed
      </div>
    );
  }

  if (paymentStatus === 'sent') {
    return (
      <div className="flex items-center gap-2 rounded-[1.25rem] bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 ring-1 ring-amber-100">
        <Clock3 className="size-4 shrink-0 text-amber-600" />
        Payment sent — awaiting confirmation
      </div>
    );
  }

  // pending
  const handleMarkSent = async () => {
    setLoading(true);
    try {
      await onMarkSent();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-3 rounded-[1.75rem] bg-rose-50 p-4 ring-1 ring-rose-100">
      <div className="flex items-center gap-2 text-sm font-semibold text-rose-800">
        <XCircle className="size-4 shrink-0 text-rose-600" />
        Payment pending — ${amountDollars} due
      </div>
      <div className="space-y-1 text-xs text-rose-700">
        <p>
          Send via Zelle to: <span className="font-semibold">{recipientZelle}</span>
        </p>
        <p>
          Recipient: <span className="font-semibold">{recipientName}</span>
        </p>
      </div>
      <Button
        size="sm"
        variant="default"
        disabled={loading}
        onClick={handleMarkSent}
        className="w-full bg-rose-600 text-white shadow-[0_10px_24px_-16px_rgba(225,29,72,0.85)] hover:bg-rose-500"
      >
        {loading ? 'Marking…' : 'Mark as Sent'}
      </Button>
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
    if (showCancelDialog) {
      dialogRef.current?.showModal();
    } else {
      dialogRef.current?.close();
    }
  }, [showCancelDialog]);

  const handleCancel = async () => {
    setCancelLoading(true);
    try {
      await onCancel();
    } finally {
      setCancelLoading(false);
      setShowCancelDialog(false);
    }
  };

  const canCancel = participantStatus === 'confirmed' || participantStatus === 'waitlisted';

  return (
    <>
      <div className="space-y-4 rounded-[1.75rem] bg-white/84 p-5 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.28)] ring-1 ring-slate-200/70">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-950">Your status</h3>
          <StatusBadge
            status={participantStatus}
            waitlistPosition={waitlistPosition}
            offerExpiresAt={offerExpiresAt}
          />
        </div>

        {paymentAmountCents > 0 && (
          <PaymentSection
            paymentStatus={paymentStatus}
            paymentAmountCents={paymentAmountCents}
            recipientName={recipientName}
            recipientZelle={recipientZelle}
            onMarkSent={onMarkSent}
          />
        )}

        {canCancel && (
          <button
            type="button"
            onClick={() => setShowCancelDialog(true)}
            disabled={isActionPending}
            className="w-full rounded-full py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50 disabled:opacity-50"
          >
            {participantStatus === 'waitlisted' ? 'Leave waitlist' : 'Cancel participation'}
          </button>
        )}
      </div>

      {/* Cancel confirmation dialog */}
      <dialog
        ref={dialogRef}
        className="m-auto w-full max-w-sm rounded-[1.75rem] bg-white p-6 shadow-2xl backdrop:bg-slate-950/60"
        onClose={() => setShowCancelDialog(false)}
      >
        <h2 className="text-lg font-semibold text-slate-950">
          {participantStatus === 'waitlisted' ? 'Leave waitlist?' : 'Cancel participation?'}
        </h2>
        <p className="mt-3 text-sm leading-7 text-slate-600">
          {participantStatus === 'waitlisted'
            ? 'You will lose your place in the waitlist. You can rejoin later if spots are available.'
            : 'Your spot will be released and the next player on the waitlist will be offered your seat.'}
        </p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <Button
            variant="outline"
            onClick={() => setShowCancelDialog(false)}
            className="w-full"
          >
            Keep spot
          </Button>
          <Button
            variant="destructive"
            disabled={cancelLoading}
            onClick={handleCancel}
            className="w-full"
          >
            {cancelLoading ? 'Cancelling…' : 'Yes, cancel'}
          </Button>
        </div>
      </dialog>
    </>
  );
}
