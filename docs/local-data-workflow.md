# Local Data Workflow

Use these commands to rebuild the local ShuttleUp demo database quickly.

## Commands
- `npm run db:reset` — remove the local SQLite database file
- `npm run db:init` — create the schema from generated Drizzle migrations
- `npm run db:seed` — populate the local database with realistic demo records

## Recommended flow
```bash
npm run db:reset
npm run db:init
npm run db:seed
```

## Seed contents
The current seed data includes:
- a demo organizer user
- multiple demo players
- one badminton group
- two venues
- one open upcoming session
- one full session with a waitlist
- participant states covering confirmed and waitlisted cases

## Why this matters
This flow gives the UI real local state without depending on external services. It is the foundation for building session list, session detail, and roster interactions locally.
