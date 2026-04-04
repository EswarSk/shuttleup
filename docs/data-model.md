# ShuttleUp Data Model - Local-First Foundation

## Goal
Design the database around the hardest real scenarios early, while keeping local development fast.

## Recommendation
Use **SQLite locally** with **Drizzle ORM** as the schema source of truth.

Why:
- zero-service local development
- fast startup, no daemon to manage
- good fit for early iteration and schema design
- Drizzle lets us keep the schema explicit and migrate later
- easier than compiling/running local PostgreSQL inside this environment

Important caveat:
- SQLite is excellent for local development and early product flows
- production can still move to PostgreSQL later
- if we design carefully, the entity model can remain stable while only some SQL details change

## Hard Scenarios To Design For First

These are the cases that break weak schemas.

1. A player belongs to multiple groups with different roles
2. A venue is reused across many groups and sessions
3. A session reaches capacity and starts a waitlist
4. A waitlisted player is promoted after a cancellation
5. Recurring session templates generate many future sessions
6. Session rules evolve after creation without corrupting past data
7. A player has attendance history, late cancellations, and future RSVPs
8. Payments exist later, but the product works before payments
9. Players have skill level + evolving rating without overwriting history
10. Court rotation and match assignments require session-time structures beyond simple RSVP rows
11. Organizers need auditability: who created, changed, cancelled, promoted
12. Notifications/reminders should be derivable from event data, not buried in UI state

## Design Principles

- Separate **templates** from **instances**
- Separate **membership** from **attendance**
- Separate **current state** from **history/events** when state transitions matter
- Store enough denormalized snapshot data on session-like entities to preserve historical truth
- Keep rating/match/payment systems modular so they can land after MVP without schema surgery

## Core Entities

### 1. users
Identity of a player/organizer.

Key fields:
- id
- full_name
- email (nullable early if auth is mocked)
- avatar_url
- skill_level
- status
- created_at
- updated_at

Notes:
- This is the canonical person record.
- Do not overload membership-specific attributes here.

### 2. groups
A badminton community/team/chat-like unit where sessions are organized.

Key fields:
- id
- name
- slug
- invite_code
- description
- home_region
- created_by_user_id
- status
- created_at
- updated_at

### 3. group_memberships
Join table between users and groups.

Key fields:
- id
- group_id
- user_id
- role (admin/member)
- membership_status (active/invited/left/removed)
- joined_at
- left_at

Why it matters:
- Users can join many groups.
- Historical membership matters.

### 4. venues
Physical places where sessions happen.

Key fields:
- id
- name
- address
- lat
- lng
- court_count
- venue_type
- notes
- created_by_user_id

### 5. group_venues
Optional association between groups and preferred venues.

Key fields:
- id
- group_id
- venue_id
- is_default
- nickname

Why it matters:
- One venue can serve many groups.
- One group can have several favorite venues.

### 6. recurring_session_templates
The repeating intention, not an actual playable occurrence.

Key fields:
- id
- group_id
- venue_id
- title
- weekday
- start_time
- end_time
- timezone
- session_type
- default_max_players
- default_courts_booked
- default_cost_per_player
- recurrence_rule
- active_from
- active_until
- created_by_user_id
- is_active

Why it matters:
- Future sessions should be generated from a durable template.
- Editing the template should not rewrite historical sessions.

### 7. sessions
Actual playable occurrences.

Key fields:
- id
- group_id
- template_id (nullable)
- venue_id
- title
- session_date
- start_at
- end_at
- timezone
- session_type
- max_players
- courts_booked
- cost_per_player
- session_status (draft/upcoming/active/completed/cancelled)
- created_by_user_id
- cancelled_at
- cancellation_reason
- created_at
- updated_at

Critical modeling choice:
- `sessions` should contain a snapshot of operational values, even if copied from a template.
- Do not depend on the template for historical truth.

### 8. session_participants
Canonical attendance/RSVP record for one user in one session.

Key fields:
- id
- session_id
- user_id
- response_status (invited/confirmed/waitlisted/declined/cancelled/no_show)
- waitlist_position
- responded_at
- confirmed_at
- cancelled_at
- cancellation_type (early/late)
- created_at
- updated_at

Why not call it just `rsvps`?
- Because this table becomes the operational attendance record and may later carry more than a simple RSVP.

### 9. session_participant_events
Event log for participant state transitions.

Key fields:
- id
- session_participant_id
- event_type (joined_waitlist/promoted/confirmed/cancelled/declined/no_show)
- actor_user_id
- metadata_json
- created_at

Why it matters:
- Promotion logic and late-cancel logic become auditable.
- Avoids losing history when current state changes.

### 10. sessions_events
Audit trail for session-level events.

Key fields:
- id
- session_id
- event_type (created/updated/cancelled/started/completed)
- actor_user_id
- metadata_json
- created_at

### 11. player_ratings
Current rating state for each player.

Key fields:
- id
- user_id
- rating_system
- current_rating
- provisional
- updated_at

### 12. rating_events
History of rating changes.

Key fields:
- id
- user_id
- session_id
- delta
- old_rating
- new_rating
- reason
- created_at

### 13. rounds
A session can have multiple play rounds.

Key fields:
- id
- session_id
- round_number
- starts_at
- ends_at
- status

### 14. matches
Assignments for a round/court.

Key fields:
- id
- round_id
- court_number
- team_a_label
- team_b_label
- score_a
- score_b
- winner

### 15. match_players
Join table between matches and users.

Key fields:
- id
- match_id
- user_id
- side (A/B)
- position

Why it matters:
- Court rotation cannot be modeled cleanly inside sessions alone.

### 16. payments (future)
Do not implement fully yet, but reserve the concept.

Key fields:
- id
- session_id
- user_id
- amount_due
- platform_fee
- amount_paid
- payment_status
- external_payment_ref
- paid_at

### 17. notifications (optional later)
Useful if we want durable reminder state.

Key fields:
- id
- user_id
- session_id
- notification_type
- delivery_channel
- delivery_status
- scheduled_for
- sent_at

## Recommended Local Database Choice

### Best choice now: SQLite + Drizzle
- Use SQLite file DB locally
- Keep schema in Drizzle
- Generate migrations locally
- Use a repository/service layer so switching to Postgres later is manageable

### Why not PostgreSQL right now?
- It is better for production realism
- But it adds environment friction immediately
- Right now the higher-value work is getting the model right and building flows

## Migration Strategy Later

To keep future Postgres migration sane:
- use UUID/text ids consistently
- avoid SQLite-only hacks in application logic
- keep timestamps explicit
- isolate raw SQL usage
- avoid leaning on loose SQLite typing in the domain layer

## First-pass ERD

```text
users
  ├──< group_memberships >── groups
  │                           ├──< recurring_session_templates
  │                           ├──< sessions
  │                           └──< group_venues >── venues
  │
  ├──< session_participants >── sessions
  │                               ├──< session_participant_events
  │                               ├──< session_events
  │                               └──< rounds
  │                                     └──< matches
  │                                           └──< match_players >── users
  │
  ├──< player_ratings
  └──< rating_events >── sessions
```

## MVP Cut Line

Must-have now:
- users
- groups
- group_memberships
- venues
- group_venues
- recurring_session_templates
- sessions
- session_participants
- session_participant_events

Can land after MVP core:
- session_events
- player_ratings
- rating_events
- rounds
- matches
- match_players
- payments
- notifications

## My Recommendation

Yes, use a local database library now.

Specifically:
- **SQLite** as the local DB engine
- **Drizzle ORM** as schema/migration layer
- design the schema for future PostgreSQL migration
- start with an ERD and core entities before wiring app flows
