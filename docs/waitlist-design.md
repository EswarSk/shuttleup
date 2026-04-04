# ShuttleUp Waitlist & Roster Design Principles

## Problem
Badminton scheduling is messy because people commit, drop, rejoin, arrive late, and change plans constantly. The product must make this chaos feel orderly without forcing organizers to manually babysit the roster.

## Product Goal
When a session is full and someone drops out, the next eligible player should be handled automatically and transparently.

## Design Principles

### 1. Model roster state explicitly
Do not treat session attendance as a boolean RSVP.

Each user in a session needs an explicit participant state such as:
- invited
- confirmed
- waitlisted
- declined
- cancelled
- no_show
- promoted_pending

### 2. Preserve event history
Current state is not enough.

We need an append-only event log for transitions like:
- joined_waitlist
- promoted
- promotion_accepted
- promotion_expired
- cancelled
- rejoined
- marked_no_show
- organizer_override

This keeps the system auditable and debuggable.

### 3. Separate current state from history
Use one canonical participant record per user per session, plus a separate event table.

- participant row = current truth
- participant events = transition history

### 4. Promotion order must be deterministic
The waitlist should be fair and reproducible.

Ordering should come from:
- manual priority override if set
- otherwise waitlist_position
- otherwise first waitlisted timestamp

### 5. Session instances must be self-contained
A session should preserve the values that mattered at the time of play.

Template edits later must not mutate historical session facts.

### 6. Organizer overrides must be allowed but visible
Organizers may need to bypass strict queue order.

If they do:
- record the actor
- record the reason
- preserve both old and new state in event history

### 7. Late-cancel behavior is a policy, not a hardcoded assumption
Different groups may want different rules. The model should support:
- no penalty
- late cancel flag
- payment/refund logic later

### 8. Auto-fill strategy should be configurable
Two likely modes:
- `auto_confirm` - first waitlisted player becomes confirmed instantly
- `offer_then_confirm` - first waitlisted player gets a temporary offer window

The schema should support both, even if the first release uses one.

### 9. Avoid coupling payments to roster state
Payments will come later. Attendance state must stand on its own.

### 10. Design for repeated churn
Users can:
- confirm
- cancel
- rejoin
- get promoted
- cancel again

The schema and service logic must tolerate repeated transitions cleanly.

## Core Tables Needed

### session_participants
One row per user per session.

Holds:
- current state
- waitlist position
- promotion deadline
- late cancel flag
- timestamps

### session_participant_events
Append-only transition log.

Holds:
- event type
- actor
- metadata
- created_at

### sessions
Needs roster policy fields such as:
- max_players
- waitlist_mode
- auto_promote_enabled
- promotion_window_minutes

## Recommended MVP Behavior

Default mode:
- if space exists -> user becomes confirmed
- if session is full -> user becomes waitlisted
- if confirmed user cancels -> next waitlisted user is promoted automatically

Safe extension path:
- later support promoted_pending with expiry window

## Example Flow

1. Session has 8 confirmed, 2 waitlisted
2. Confirmed player cancels
3. Participant state changes to cancelled
4. System finds next eligible waitlisted user
5. If mode = auto_confirm:
   - that user becomes confirmed
   - participant event recorded
6. If mode = offer_then_confirm:
   - that user becomes promoted_pending
   - deadline set
   - if expired, next user gets offer

## What This Prevents
- unfair or ambiguous waitlist ordering
- hidden organizer changes
- broken history after multiple plan changes
- inability to explain why someone gained/lost a spot
- schema rewrites later when promotions become more sophisticated
