'use client';

import { useRouter } from 'next/navigation';
import { useTransition } from 'react';

import { PlayerStatusCard } from './player-status-card';

type PaymentStatus = 'pending' | 'sent' | 'confirmed';
type ParticipantStatus = 'confirmed' | 'waitlisted' | 'promoted_pending';

type PlayerStatusWrapperProps = {
  sessionId: string;
  participantStatus: ParticipantStatus;
  waitlistPosition?: number | null;
  offerExpiresAt?: number | null;
  paymentStatus: PaymentStatus;
  paymentAmountCents: number;
  recipientName: string;
  recipientZelle: string;
};

export function PlayerStatusWrapper({
  sessionId,
  participantStatus,
  waitlistPosition,
  offerExpiresAt,
  paymentStatus,
  paymentAmountCents,
  recipientName,
  recipientZelle,
}: PlayerStatusWrapperProps) {
  const router = useRouter();
  const [, startTransition] = useTransition();

  const handleMarkSent = async () => {
    const res = await fetch(`/api/sessions/${sessionId}/payment`, {
      method: 'PATCH',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ action: 'mark_sent' }),
    });
    if (res.ok) {
      startTransition(() => router.refresh());
    }
  };

  const handleCancel = async () => {
    const res = await fetch(`/api/sessions/${sessionId}/cancel`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
    });
    if (res.ok) {
      startTransition(() => router.refresh());
    }
  };

  return (
    <PlayerStatusCard
      sessionId={sessionId}
      participantStatus={participantStatus}
      waitlistPosition={waitlistPosition}
      offerExpiresAt={offerExpiresAt}
      paymentStatus={paymentStatus}
      paymentAmountCents={paymentAmountCents}
      recipientName={recipientName}
      recipientZelle={recipientZelle}
      onMarkSent={handleMarkSent}
      onCancel={handleCancel}
    />
  );
}
