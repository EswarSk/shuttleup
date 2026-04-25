import { createNotification } from './service';

function sessionUrl(sessionId: string): string {
  return `/app/sessions/${sessionId}`;
}

/**
 * Notify a user that they have been offered a spot off the waitlist.
 * Fire-and-forget: caller should not await the result.
 */
export function notifySlotOffer(
  userId: string,
  sessionId: string,
  sessionName: string,
  expiresAt: number
): void {
  createNotification(userId, {
    type: 'slot_offer',
    title: 'Spot available!',
    body: `A spot opened up in "${sessionName}". Accept before the offer expires.`,
    action_url: sessionUrl(sessionId),
    expires_at: expiresAt,
  }).catch((err: unknown) => {
    console.error('[notifications] notifySlotOffer failed', err);
  });
}

/**
 * Notify a user that their waitlist spot has been auto-confirmed.
 */
export function notifySlotConfirmed(userId: string, sessionId: string, sessionName: string): void {
  createNotification(userId, {
    type: 'slot_confirmed',
    title: "You're in!",
    body: `You've been confirmed for "${sessionName}".`,
    action_url: sessionUrl(sessionId),
  }).catch((err: unknown) => {
    console.error('[notifications] notifySlotConfirmed failed', err);
  });
}

/**
 * Notify a user that payment is due for a session.
 */
export function notifyPaymentRequest(
  userId: string,
  sessionId: string,
  amount: number,
  recipientName: string,
  recipientZelle: string
): void {
  createNotification(userId, {
    type: 'payment_request',
    title: 'Payment requested',
    body: `Please send $${amount.toFixed(2)} to ${recipientName} via Zelle (${recipientZelle}).`,
    action_url: sessionUrl(sessionId),
  }).catch((err: unknown) => {
    console.error('[notifications] notifyPaymentRequest failed', err);
  });
}

/**
 * Notify a user that their payment has been confirmed.
 */
export function notifyPaymentConfirmed(userId: string, sessionId: string): void {
  createNotification(userId, {
    type: 'payment_confirmed',
    title: 'Payment confirmed',
    body: 'Your payment has been confirmed. See you on the court!',
    action_url: sessionUrl(sessionId),
  }).catch((err: unknown) => {
    console.error('[notifications] notifyPaymentConfirmed failed', err);
  });
}

/**
 * Notify a user that their slot offer has expired.
 */
export function notifyOfferExpired(userId: string, sessionId: string, sessionName: string): void {
  createNotification(userId, {
    type: 'offer_expired',
    title: 'Offer expired',
    body: `Your spot offer for "${sessionName}" has expired. You've been returned to the waitlist.`,
    action_url: sessionUrl(sessionId),
  }).catch((err: unknown) => {
    console.error('[notifications] notifyOfferExpired failed', err);
  });
}
