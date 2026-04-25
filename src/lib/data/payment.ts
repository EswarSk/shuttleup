import { sqlite } from '@/db/client';

export type SessionPaymentConfig = {
  paymentAmountCents: number | null;
  paymentRecipientName: string | null;
  paymentRecipientZelle: string | null;
};

export type ParticipantPaymentStatus = {
  paymentStatus: 'pending' | 'sent' | 'confirmed';
};

export type AdminParticipantRow = {
  userId: string;
  name: string;
  venueAccountName: string | null;
  status:
    | 'invited'
    | 'confirmed'
    | 'waitlisted'
    | 'declined'
    | 'cancelled'
    | 'no_show'
    | 'promoted_pending';
  paymentStatus: 'pending' | 'sent' | 'confirmed';
  courtAssignment: null;
  isGuest: false;
};

export type AdminGuestRow = {
  id: string;
  hostUserId: string;
  name: string;
  venueAccountName: string;
  paymentStatus: 'pending' | 'sent' | 'confirmed';
  courtAssignment: null;
  isGuest: true;
};

export type AdminSessionSummary = {
  totalConfirmed: number;
  totalWaitlisted: number;
  paymentCounts: {
    pending: number;
    sent: number;
    confirmed: number;
  };
  participants: AdminParticipantRow[];
  guests: AdminGuestRow[];
};

export type ParticipantByOfferToken = {
  id: string;
  sessionId: string;
  userId: string;
  responseStatus: string;
  offerToken: string;
  offerExpiresAt: number;
};

export type PlayerSessionStatus = {
  status:
    | 'invited'
    | 'confirmed'
    | 'waitlisted'
    | 'declined'
    | 'cancelled'
    | 'no_show'
    | 'promoted_pending';
  waitlistPosition: number | null;
  paymentStatus: 'pending' | 'sent' | 'confirmed';
  offerExpiresAt: number | null;
};

type PaymentConfigRow = {
  payment_amount_cents: number | null;
  payment_recipient_name: string | null;
  payment_recipient_zelle: string | null;
};

type PaymentStatusRow = {
  payment_status: 'pending' | 'sent' | 'confirmed';
};

type AdminParticipantDbRow = {
  user_id: string;
  full_name: string;
  venue_account_name: string | null;
  response_status: AdminParticipantRow['status'];
  payment_status: 'pending' | 'sent' | 'confirmed';
};

type AdminGuestDbRow = {
  id: string;
  host_user_id: string;
  guest_name: string;
  guest_venue_account_name: string;
  payment_status: 'pending' | 'sent' | 'confirmed';
};

type OfferTokenRow = {
  id: string;
  session_id: string;
  user_id: string;
  response_status: string;
  offer_token: string;
  offer_expires_at: number;
};

type PlayerStatusRow = {
  response_status: PlayerSessionStatus['status'];
  waitlist_position: number | null;
  payment_status: 'pending' | 'sent' | 'confirmed';
  offer_expires_at: number | null;
};

// prepare<BindParameters, Result> — first param is bind types, second is row type
const getSessionPaymentConfigStmt = sqlite.prepare<[string], PaymentConfigRow>(`
  SELECT payment_amount_cents, payment_recipient_name, payment_recipient_zelle
  FROM sessions
  WHERE id = ?
`);

export function getSessionPaymentConfig(sessionId: string): SessionPaymentConfig | null {
  const row = getSessionPaymentConfigStmt.get(sessionId);
  if (!row) return null;
  return {
    paymentAmountCents: row.payment_amount_cents,
    paymentRecipientName: row.payment_recipient_name,
    paymentRecipientZelle: row.payment_recipient_zelle,
  };
}

const getParticipantPaymentStatusStmt = sqlite.prepare<[string, string], PaymentStatusRow>(`
  SELECT payment_status
  FROM session_participants
  WHERE session_id = ? AND user_id = ?
`);

export function getParticipantPaymentStatus(sessionId: string, userId: string): ParticipantPaymentStatus | null {
  const row = getParticipantPaymentStatusStmt.get(sessionId, userId);
  if (!row) return null;
  return { paymentStatus: row.payment_status };
}

const getAdminParticipantsStmt = sqlite.prepare<[string], AdminParticipantDbRow>(`
  SELECT sp.user_id, u.full_name, u.venue_account_name, sp.response_status, sp.payment_status
  FROM session_participants sp
  INNER JOIN users u ON u.id = sp.user_id
  WHERE sp.session_id = ?
  ORDER BY sp.response_status, u.full_name
`);

const getAdminGuestsStmt = sqlite.prepare<[string], AdminGuestDbRow>(`
  SELECT id, host_user_id, guest_name, guest_venue_account_name, payment_status
  FROM session_guests
  WHERE session_id = ?
  ORDER BY guest_name
`);

export function getAdminSessionSummary(sessionId: string): AdminSessionSummary {
  const rows = getAdminParticipantsStmt.all(sessionId);
  const guestRows = getAdminGuestsStmt.all(sessionId);

  const participants: AdminParticipantRow[] = rows.map((row) => ({
    userId: row.user_id,
    name: row.full_name,
    venueAccountName: row.venue_account_name,
    status: row.response_status,
    paymentStatus: row.payment_status,
    courtAssignment: null,
    isGuest: false,
  }));

  const guests: AdminGuestRow[] = guestRows.map((row) => ({
    id: row.id,
    hostUserId: row.host_user_id,
    name: row.guest_name,
    venueAccountName: row.guest_venue_account_name,
    paymentStatus: row.payment_status,
    courtAssignment: null,
    isGuest: true,
  }));

  const confirmedParticipants = participants.filter(
    (p) => p.status === 'confirmed' || p.status === 'promoted_pending'
  );
  const totalConfirmed = confirmedParticipants.length + guests.length;
  const totalWaitlisted = participants.filter((p) => p.status === 'waitlisted').length;

  const allActive = [...confirmedParticipants, ...guests];
  const paymentCounts = {
    pending: allActive.filter((p) => p.paymentStatus === 'pending').length,
    sent: allActive.filter((p) => p.paymentStatus === 'sent').length,
    confirmed: allActive.filter((p) => p.paymentStatus === 'confirmed').length,
  };

  return { totalConfirmed, totalWaitlisted, paymentCounts, participants, guests };
}

const getParticipantByOfferTokenStmt = sqlite.prepare<[string, number], OfferTokenRow>(`
  SELECT id, session_id, user_id, response_status, offer_token, offer_expires_at
  FROM session_participants
  WHERE offer_token = ? AND offer_expires_at > ?
`);

export function getParticipantByOfferToken(token: string): ParticipantByOfferToken | null {
  const nowSeconds = Math.floor(Date.now() / 1000);
  const row = getParticipantByOfferTokenStmt.get(token, nowSeconds);
  if (!row) return null;
  return {
    id: row.id,
    sessionId: row.session_id,
    userId: row.user_id,
    responseStatus: row.response_status,
    offerToken: row.offer_token,
    offerExpiresAt: row.offer_expires_at,
  };
}

const getPlayerSessionStatusStmt = sqlite.prepare<[string, string], PlayerStatusRow>(`
  SELECT response_status, waitlist_position, payment_status, offer_expires_at
  FROM session_participants
  WHERE session_id = ? AND user_id = ?
`);

export function getPlayerSessionStatus(sessionId: string, userId: string): PlayerSessionStatus | null {
  const row = getPlayerSessionStatusStmt.get(sessionId, userId);
  if (!row) return null;
  return {
    status: row.response_status,
    waitlistPosition: row.waitlist_position,
    paymentStatus: row.payment_status,
    offerExpiresAt: row.offer_expires_at,
  };
}
