# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Overview
ShuttleUp is a badminton scheduling PWA built with Next.js 16, TypeScript, Tailwind CSS v4, and a local-first SQLite database (better-sqlite3 + Drizzle ORM). The `phase0` branch uses seed-based credentials for auth — no external auth provider.

## Commands
```bash
npm run dev           # start dev server
npm run build         # production build
npm run lint          # ESLint
npm run typecheck     # tsc --noEmit
npm run test          # vitest run (unit)
npm run test:coverage # vitest with coverage (80% threshold)
npm run test:e2e      # Playwright

# Run a single test file:
npx vitest run src/lib/roster/service.test.ts

# Database lifecycle:
npm run db:init       # create schema (first time)
npm run db:reset      # drop and recreate schema
npm run db:seed       # populate with demo data
npm run db:generate   # generate Drizzle migration files
npm run db:push       # apply schema changes without migration
npm run db:studio     # Drizzle visual inspector
```

## Architecture

### Database
- **Engine**: SQLite file (`./local.db`, overridden by `DATABASE_URL`)
- **ORM**: Drizzle — schema in `src/db/schema.ts`, client in `src/db/client.ts`
- **Read layer**: `src/lib/data/` uses raw `better-sqlite3` prepared statements (synchronous — safe in RSCs)
- **Write layer**: `src/lib/roster/service.ts` uses the Drizzle async API
- **Local app store**: `src/lib/dev/local-app-store.ts` handles session creation, profile updates, venue lookups, and auto-seeds the DB on first call — no manual `db:seed` required in dev if this module is imported

### Auth (seed-based, no external provider)
- `src/lib/auth/session.ts` — cookie `shuttleup-auth-user` stores the active user ID; `getCurrentUser`, `requireCurrentUser`, `signInAsUser`, `signOutUser`
- `src/lib/dev/seed-data.ts` exports `seedCredentials` (email + password pairs) used by the sign-in API route
- The `(app)` layout (`src/app/(app)/layout.tsx`) calls `requireCurrentUser()` and redirects unauthenticated visitors to `/auth/sign-in`
- Auth pages live at `/auth/sign-in`, `/auth/sign-up`, `/auth/onboarding`

### Internal API pattern
RSCs do **not** call the roster service or DB directly for mutations — they go through internal fetch wrappers instead:
- `src/lib/api/client.ts` — `internalApiFetch` / `internalApiJson`: forwards cookies from the RSC context when calling internal routes
- `src/lib/api/config.ts` — resolves `INTERNAL_API_BASE_URL` (empty string in dev, absolute URL in production)
- `src/lib/api/types.ts` — shared response types for internal API endpoints

**Mutation flow**: Server Action → `internalApiFetch('/api/...')` → Route Handler → roster service / local-app-store → `revalidatePath`

**Read flow in RSCs**: `internalApiJson('/api/...')` → Route Handler → `src/lib/data/` query → RSC renders result

### Route structure
- `src/app/api/auth/` — sign-in, sign-up, onboarding endpoints
- `src/app/api/sessions/` — list, detail, join, cancel, accept-offer, decline-offer
- `src/app/api/profile/` — GET current user, PATCH profile
- `src/app/api/demo/switch-user/` — dev-only user switcher
- `src/app/(app)/app/` — authenticated pages: sessions list, session detail, create session, profile
- Server Actions in each page directory (`actions.ts`) call `internalApiFetch` then `revalidatePath` + `redirect`

### Roster service (`src/lib/roster/service.ts`)
Core domain logic — called only from API route handlers, never from Server Actions directly:
- `joinSession` — confirms if capacity available, otherwise waitlists
- `cancelParticipation` — cancels and auto-promotes next waitlisted player
- `acceptPromotion` / `expirePromotion` — `offer_then_confirm` waitlist flow
- All mutations append audit events to `session_participant_events`
- Accepts optional `database` param for test injection

### Testing
- Unit tests colocated with source (`*.test.ts`) or in `src/__tests__/`
- Vitest + jsdom; setup at `src/test/setup.ts`
- `src/lib/roster/test-helpers.ts` — in-memory DB fixtures for roster service tests
- E2E tests in `e2e/` via Playwright

## Standards
- TypeScript strict mode — no `any`
- Explicit validation at API route boundaries (route handlers validate inputs before calling services)
- Mobile-first UI; components kept small and purposeful
- Use `src/lib/id.ts` for all ID generation

## Delivery
- `docs/backlog.md` and `docs/backlog.csv` are the source of truth for task status; keep both in sync
- Track work by backlog task ID (e.g. T-081), not phase labels
