export type ParticipantStatus =
  | 'invited'
  | 'confirmed'
  | 'waitlisted'
  | 'declined'
  | 'cancelled'
  | 'no_show'
  | 'promoted_pending';

export type ParticipantEventType =
  | 'joined_waitlist'
  | 'promoted'
  | 'promotion_accepted'
  | 'promotion_expired'
  | 'confirmed'
  | 'declined'
  | 'cancelled'
  | 'rejoined'
  | 'marked_no_show'
  | 'organizer_override';

export type WaitlistMode = 'auto_confirm' | 'offer_then_confirm';
