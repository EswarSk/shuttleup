# ShuttleUp Project Context

## Overview
ShuttleUp is a badminton scheduling PWA built with Next.js, TypeScript, Tailwind CSS, and planned Supabase/Vercel infrastructure.

## Current Phase
Phase 0 - foundation. Priorities: scaffold cleanly, enforce strong standards, and keep the codebase ready for auth, groups, sessions, and RSVP flows.

## Standards
- TypeScript strict mode
- Avoid `any`
- Prefer explicit validation schemas at app boundaries
- Keep components small and purposeful
- Mobile-first UI
- Add tests for critical paths
- Never commit secrets

## Structure
- `src/app` - app routes
- `src/components` - UI components
- `src/lib` - utilities and integrations
- `src/__tests__` - unit tests
- `e2e` - Playwright tests

## Commands
- `npm run dev`
- `npm run build`
- `npm run lint`
- `npm run typecheck`
- `npm run test`
- `npm run test:e2e`

## Known Issues
- External services not wired yet: Supabase, Vercel, Sentry, domain/DNS, uptime monitoring.
- Project task backlog still needs to be codified from the planning document.
