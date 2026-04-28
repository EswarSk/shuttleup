# ShuttleUp Backend Service

This is a standalone TypeScript backend service for ShuttleUp, designed to be deployed as a separate Vercel project and backed by Postgres.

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

## Deploy on Vercel

1. Create a new Vercel project with root directory `services/backend`.
2. Add required env vars.
3. Deploy.

## Connect UI to backend

In UI project env:

- `BACKEND_API_BASE_URL=https://<backend-service-domain>`

The UI uses this via `/Users/eswaravegi/shuttleup/src/lib/api/config.ts`.
