# ShuttleUp Backend Service (Decoupling Adapter)

This folder is a separate deployable backend service intended to sit between the UI app and backend domain logic.

## What this currently does

- Exposes `/api/health`
- Proxies all `/api/*` requests to an upstream API base URL

This gives you an immediate, low-risk way to decouple UI deployment from backend deployment while preserving existing behavior.

## Environment variables

- `UPSTREAM_API_BASE_URL` (required): The current API origin to forward requests to.
  - Example: `https://your-current-app.vercel.app`

## Deploy on Vercel

1. Create a new Vercel project with root directory `services/backend`.
2. Set `UPSTREAM_API_BASE_URL`.
3. Deploy.

## Point the UI to this backend

In the UI project, set:

- `BACKEND_API_BASE_URL=https://<your-backend-service-domain>`

`src/lib/api/config.ts` now prefers `BACKEND_API_BASE_URL` and falls back to `INTERNAL_API_BASE_URL`.

## Next migration step (recommended)

Replace proxy forwarding incrementally with native backend handlers by domain:

1. Auth/session identity
2. Sessions CRUD
3. Roster join/cancel/promotion
4. Guests + payment
5. Notifications

Then remove `UPSTREAM_API_BASE_URL` dependency.
