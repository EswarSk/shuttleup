# ShuttleUp Backend Service

This is a standalone TypeScript backend service for ShuttleUp, backed by Postgres.

## Features implemented

- Auth APIs (`/api/auth/*`) with cookie-based session
- Profile APIs (`/api/profile*`)
- Notifications APIs (`/api/notifications*`)
- Sessions APIs:
  - list/create/detail/update
  - join/cancel/accept-offer/decline-offer
  - guests
  - payment
  - admin summary
  - public session view

## Runtime

- Framework: Hono (`services/backend/index.ts`)
- Database: Postgres via `pg`
- Local server: Node via `@hono/node-server` (`services/backend/server.ts`)

## Environment variables

Copy `.env.example` and set:

- `DATABASE_URL`
- `DEFAULT_GROUP_ID`
- `DEFAULT_TIMEZONE`
- `AUTH_COOKIE_NAME`
- `AUTH_COOKIE_SECURE`
- `AUTH_COOKIE_SAME_SITE`
- `AUTH_COOKIE_DOMAIN` (optional)
- `FRONTEND_ORIGIN`

## Schema setup

Run the SQL in `services/backend/sql/schema.sql` against your Postgres database.

## Local run

From `services/backend`:

```bash
npm install
npm run dev
```

Default local port is `4000`. Override with `PORT`.

## Connect UI to backend

In UI project env:

- `BACKEND_API_BASE_URL=https://<backend-service-domain>`

The UI uses this via `/Users/eswaravegi/shuttleup/src/lib/api/config.ts`.

## Seed and scenario checks

This backend now includes richer scenario data aligned with:

- `/Users/eswaravegi/shuttleup/docs/waitlist-design.md`
- `/Users/eswaravegi/shuttleup/docs/scenario-matrix.md`
- `/Users/eswaravegi/shuttleup/docs/bgf-scenarios.md`

Run:

```bash
npm run seed
npm run test:scenarios
```

Coverage includes:

- full session + waitlist ordering
- offer-then-confirm pending promotions
- cancellation/rejoin/no_show history
- guest capacity/payment rows
- notification type coverage

## Queue-backed notifications

Notifications are now produced through a Postgres-backed queue table (`notification_jobs`) and processed by an in-process worker.

Config (env):

- `NOTIFICATION_WORKER_ENABLED=true|false`
- `NOTIFICATION_QUEUE_POLL_MS=3000`

Triggered events include:

- slot offers (`slot_offer`)
- offer expired (`offer_expired`)
- slot confirmed (`slot_confirmed`)
- payment sent to organizer (`payment_request`)
- payment confirmed to player (`payment_confirmed`)

## Deploy later

When you’re ready, you can still deploy this service to Vercel (or another Node host) by setting the same environment variables.
