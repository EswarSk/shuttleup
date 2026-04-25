# ShuttleUp Feature Specs

Minimal one-paragraph specs for planned product features. Each entry maps to a backlog task ID.

---

## T-096 — Venue account name on user profile

Players register with a display name on CourtReserve or Synergy that differs from their real name; the admin needs the booking-system handle to build a court roster and spot duplicates. This feature adds an optional `venue_account_name` field to the user profile, surfaced as an editable text input on the profile page and included in all session roster exports.

- Profile page has a "Venue account name (CourtReserve / Synergy)" input that saves via PATCH `/api/profile`.
- Field is visible to the session organizer on the admin dashboard roster export.
- Field is not required for sign-up but flagged as missing on the profile page until filled.

---

## T-097 — Ordered waitlist with timed slot offers (30-min expiry, auto-cascade)

When a confirmed slot opens, the next waitlisted player receives a timed offer; if they do not accept within 30 minutes the offer expires and the slot cascades to the next player automatically. This formalises the existing `offer_then_confirm` domain flow end-to-end so no manual admin intervention is needed.

- Offer expiry is stored as a timestamp; a background job (or on-request evaluation) marks offers expired after 30 min.
- Expired offers trigger promotion of the next eligible waitlisted player with a fresh 30-min window.
- The offered player sees a prominent "Accept slot" CTA with a countdown on their status page.

---

## T-098 — Payment handshake state tracking (pending→sent→confirmed)

ShuttleUp does not integrate with Zelle or any payment processor; instead it tracks the state of the offline payment per participant per session so the organizer and player share a single source of truth. States are `pending` (owe), `sent` (player claims sent), and `confirmed` (organizer confirms receipt).

- A `payment_status` column (or separate table) tracks state per `session_participant` row.
- Players can mark their own payment as `sent` from their status page.
- Organizers can mark payment as `confirmed` or revert it to `pending` from the admin dashboard.

---

## T-099 — Admin session dashboard (fill %, payment status, court roster export)

Organizers need a single page to see session health at a glance — how full the session is, who has paid, and a court-ready roster — without manually tallying a WhatsApp thread. This dashboard is scoped to sessions the logged-in user created or co-organises.

- Dashboard shows confirmed count, capacity, waitlist depth, and % filled per session.
- Payment status column per confirmed player shows `pending / sent / confirmed` with one-click confirm.
- "Export roster" action produces a plain-text or CSV list of `venue_account_name` entries suitable for CourtReserve entry.

---

## T-100 — Shareable public session registration page

The organizer currently shares a CourtReserve link in WhatsApp; this feature replaces that with a ShuttleUp public URL that lets any recipient register interest without needing a full account first. It drives traffic into the ShuttleUp auth and roster flows directly.

- Each session has a stable `/join/[token]` public route that shows session details and a registration form.
- Unauthed visitors can enter name, email, and venue account name; an account is created or matched on submit.
- Confirmed and waitlisted status is shown immediately after registration.

---

## T-101 — One-tap WhatsApp payment nudge from admin dashboard

Chasing individual players for payment via WhatsApp is the organizer's biggest manual burden. This feature generates a pre-filled `wa.me` deep-link from the admin dashboard targeting each unpaid confirmed player, opened in a new tab with a standard message template.

- Admin dashboard shows a "Nudge" button per unpaid confirmed participant.
- Clicking opens `https://wa.me/<phone>?text=<encoded_message>` with a pre-written payment reminder.
- Message template includes session date, venue, amount owed, and organizer name; phone number is pulled from user profile.

---

## T-102 — Guest / +1 registration (host adds guest's venue name + handles payment)

Regular players often bring a guest who has no ShuttleUp account and no CourtReserve handle; the host player sponsors the guest slot and is responsible for collecting payment. This feature lets an organizer or the host player add a named guest to a session roster without creating a full account for the guest.

- A host player (confirmed in the session) can add a guest with just a display name and venue account name.
- The guest row appears on the roster linked to the host; payment responsibility is shown as the host's.
- Guest rows are included in the admin roster export and count against session capacity.

---

## T-103 — Player self-service status page

Players currently have to ask the organizer or scan a group chat to know their session status. This feature gives each player a personal view of their standing — confirmed or waitlisted position — and their payment state for every upcoming session they are registered in.

- Authenticated players see a "My sessions" list with status badge: `confirmed`, `waitlisted (#N)`, or `offer pending`.
- Each row shows payment state and, if payment is `pending`, a "Mark as sent" action.
- Waitlisted players see their numeric queue position updated in real time on page load.

---

## T-104 — Player-initiated dropout + automatic waitlist cascade

Players need to be able to cancel their own spot without messaging the organizer, and the roster should self-heal immediately. This extends the existing cancel/auto-promote domain logic to be fully player-driven with clear UI and no organizer action required.

- A confirmed or waitlisted player can cancel from the session detail page or their status page.
- On cancel, the roster service immediately offers the next waitlisted player a timed slot (30-min window per T-097).
- The cancelling player sees a confirmation screen; the organizer's dashboard reflects the change without a page refresh.
