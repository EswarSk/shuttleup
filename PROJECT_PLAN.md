# ShuttleUp Execution Plan

## Source
Derived from the ShuttleUp V2 detailed plan shared on 2026-04-03.

## Delivery Principle
Use the original plan as a strong brief, but execute pragmatically. Build the product in small verified increments.

## Phase 0
- P0.T01 Create repository and initialize project
- P0.T02 Scaffold Next.js application
- P0.T03 Tighten linting and formatting
- P0.T04 Prepare Supabase integration scaffolding
- P0.T05 Define initial database schema and RLS
- P0.T06 Prepare Vercel deployment configuration
- P0.T07 Add CI pipeline
- P0.T08 Add Sentry integration
- P0.T09 Domain and DNS setup
- P0.T10 Uptime monitoring
- P0.T11 Vitest + Playwright
- P0.T12 Create and maintain project context docs

## Current Reality
Completed or in progress locally:
- project scaffold
- base docs
- test framework setup
- initial landing page replacement

Blocked on credentials/external accounts:
- GitHub repo creation
- Supabase project link and keys
- Vercel linking and deployment
- Sentry
- Cloudflare DNS
- UptimeRobot

## Next Delivery Target
Finish the local foundation so the app builds, lints, typechecks, and has baseline tests passing. Then formalize the Phase 0 backlog and ask only for the minimum external credentials needed.
