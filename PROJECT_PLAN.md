# ShuttleUp Execution Plan

## Source
Derived from the ShuttleUp V2 detailed plan shared on 2026-04-03.

## Delivery Principle
Use the original plan as a strong brief, but execute pragmatically. Build the product in small verified increments.

## Phase 0
- P0.T01 Create repository and initialize project
- P0.T02 Scaffold Next.js application
- P0.T03 Tighten linting and formatting
- P0.T04 Prepare local PostgreSQL + Drizzle scaffolding
- P0.T05 Define initial database schema
- P0.T06 Prepare local development workflows
- P0.T07 Add CI pipeline
- P0.T08 Add observability stubs for later hosted integration
- P0.T09 Keep deployment concerns deferred until local core is stable
- P0.T10 Prepare lightweight local health checks where useful
- P0.T11 Vitest + Playwright
- P0.T12 Create and maintain project context docs

## Current Reality
Completed or in progress locally:
- project scaffold
- base docs
- test framework setup
- initial landing page replacement
- git initialized with local placeholder identity
- local PostgreSQL/Drizzle foundation started

Deferred intentionally for local-only Phase 0:
- GitHub remote creation
- Supabase
- Vercel
- Sentry
- Cloudflare DNS
- UptimeRobot

## Next Delivery Target
Finish the local foundation so the app builds, lints, typechecks, and has baseline tests passing while the backend shape is prepared against local PostgreSQL. Then move into schema iteration and local app flows before any hosted integrations.
