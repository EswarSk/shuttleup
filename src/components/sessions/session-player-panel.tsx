'use client';

import { UserPlus } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';

import { AddGuestModal } from './add-guest-modal';
import { PlayerStatusWrapper } from './player-status-wrapper';

type PaymentStatus = 'pending' | 'sent' | 'confirmed';
type ParticipantStatus = 'confirmed' | 'waitlisted' | 'promoted_pending';

type SessionPlayerPanelProps = {
  sessionId: string;
  participantStatus: ParticipantStatus;
  waitlistPosition?: number | null;
  offerExpiresAt?: number | null;
  paymentStatus: PaymentStatus;
  paymentAmountCents: number;
  recipientName: string;
  recipientZelle: string;
  isConfirmed: boolean;
};

export function SessionPlayerPanel({
  sessionId,
  participantStatus,
  waitlistPosition,
  offerExpiresAt,
  paymentStatus,
  paymentAmountCents,
  recipientName,
  recipientZelle,
  isConfirmed,
}: SessionPlayerPanelProps) {
  const [guestModalOpen, setGuestModalOpen] = useState(false);

  return (
    <>
      <PlayerStatusWrapper
        sessionId={sessionId}
        participantStatus={participantStatus}
        waitlistPosition={waitlistPosition}
        offerExpiresAt={offerExpiresAt}
        paymentStatus={paymentStatus}
        paymentAmountCents={paymentAmountCents}
        recipientName={recipientName}
        recipientZelle={recipientZelle}
      />

      {isConfirmed && (
        <Button
          variant="outline"
          size="sm"
          onClick={() => setGuestModalOpen(true)}
          className="flex w-full items-center gap-2"
        >
          <UserPlus className="size-4" />
          ＋ Add Guest
        </Button>
      )}

      <AddGuestModal
        sessionId={sessionId}
        open={guestModalOpen}
        onClose={() => setGuestModalOpen(false)}
      />
    </>
  );
}
