'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { Button } from '@/components/ui/button';

type PaymentStatus = 'pending' | 'sent' | 'confirmed';

type Participant = {
  id: string;
  user_id: string;
  name: string;
  venue_account_name: string | null;
  status: string;
  payment_status: PaymentStatus;
};

type Guest = {
  id: string;
  host_user_id: string;
  name: string;
  venue_account_name: string;
  payment_status: PaymentStatus;
};

export function AdminGuestRow({
  guest,
  sessionLabel,
  paymentAmountDollars,
  recipientZelle,
}: {
  guest: Guest;
  sessionLabel: string;
  paymentAmountDollars: number;
  recipientZelle: string;
}) {
  const whatsappUrl = buildWhatsAppLink(
    guest.name,
    paymentAmountDollars,
    recipientZelle,
    sessionLabel,
  );

  return (
    <li className="flex flex-col gap-3 rounded-[1.75rem] bg-slate-50/90 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-slate-950">{guest.name}</p>
        {guest.venue_account_name && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{guest.venue_account_name}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
            Guest
          </span>
          <PaymentBadge status={guest.payment_status} />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-2">
        {guest.payment_status === 'pending' && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#22c55e]"
          >
            Send Reminder
          </a>
        )}
      </div>
    </li>
  );
}

function buildWhatsAppLink(name: string, amount: number, recipientZelle: string, sessionLabel: string) {
  const msg = `Hey ${name}, please send $${amount} via Zelle to ${recipientZelle} for the ${sessionLabel} session. Thanks!`;
  return `https://wa.me/?text=${encodeURIComponent(msg)}`;
}

function PaymentBadge({ status }: { status: PaymentStatus }) {
  if (status === 'confirmed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100">
        ✅ Paid
      </span>
    );
  }
  if (status === 'sent') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-100">
        🟡 Sent
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-medium text-rose-700 ring-1 ring-rose-100">
      🔴 Pending
    </span>
  );
}

function StatusBadge({ status }: { status: string }) {
  if (status === 'confirmed') {
    return (
      <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700 ring-1 ring-emerald-100">
        Confirmed
      </span>
    );
  }
  if (status === 'waitlisted') {
    return (
      <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-medium text-amber-700 ring-1 ring-amber-100">
        Waitlisted
      </span>
    );
  }
  return (
    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
      {status}
    </span>
  );
}

export function AdminParticipantRow({
  participant,
  sessionId,
  sessionLabel,
  paymentAmountDollars,
  recipientZelle,
}: {
  participant: Participant;
  sessionId: string;
  sessionLabel: string;
  paymentAmountDollars: number;
  recipientZelle: string;
}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const handleConfirmPayment = async () => {
    const res = await fetch(`/api/sessions/${sessionId}/payment`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'confirm', userId: participant.user_id }),
    });
    if (res.ok) {
      startTransition(() => router.refresh());
    }
  };

  const whatsappUrl = buildWhatsAppLink(
    participant.name,
    paymentAmountDollars,
    recipientZelle,
    sessionLabel,
  );

  return (
    <li className="flex flex-col gap-3 rounded-[1.75rem] bg-slate-50/90 p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0 flex-1">
        <p className="truncate font-semibold text-slate-950">{participant.name}</p>
        {participant.venue_account_name && (
          <p className="mt-0.5 truncate text-xs text-slate-500">{participant.venue_account_name}</p>
        )}
        <div className="mt-2 flex flex-wrap gap-2">
          <StatusBadge status={participant.status} />
          <PaymentBadge status={participant.payment_status} />
        </div>
      </div>

      <div className="flex shrink-0 flex-wrap gap-2">
        {participant.payment_status === 'pending' && (
          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#25D366] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#22c55e]"
          >
            Send Reminder
          </a>
        )}
        {participant.payment_status === 'sent' && (
          <Button
            size="sm"
            variant="secondary"
            disabled={isPending}
            onClick={handleConfirmPayment}
          >
            {isPending ? 'Confirming…' : '✅ Confirm Payment'}
          </Button>
        )}
      </div>
    </li>
  );
}
