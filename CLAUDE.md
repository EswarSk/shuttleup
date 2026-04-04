# ShuttleUp Project Context

## Overview
ShuttleUp is a badminton scheduling PWA built with Next.js, TypeScript, Tailwind CSS, and a local-first PostgreSQL foundation for Phase 0.

## Current Delivery Mode
Task-oriented delivery. Track progress by backlog task ID, not by phase labels.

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
- External services remain intentionally deferred in local-first development.
- Backlog is now the source of truth; keep `docs/backlog.md` and `docs/backlog.csv` updated as tasks change.
