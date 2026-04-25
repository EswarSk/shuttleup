# ShuttleUp Backlog

This is the task-level source of truth for delivery status.

## Status legend
- `todo`
- `in_progress`
- `blocked`
- `done`
- `deferred`

## Current focus queue
- **T-086** Unify auth identity and RSVP actor model — `in_progress`
- **T-087** Replace raw SQLite read layer with shared Drizzle-backed query layer — `todo`
- **T-088** Fix session summary correctness for promoted-pending capacity states — `todo`
- **T-089** Remove route-dependent local app initialization side effects — `todo`
- **T-090** Add schema-based form validation for auth/profile/session actions — `todo`
- **T-091** Add interaction test coverage for RSVP and notices — `todo`
- **T-092** Hide internal demo switching from primary production UX path — `todo`
- **T-093** Improve discovery usefulness with grouping/filter-ready summary structure — `todo`
- **T-094** Tighten auth cookie safety for non-demo production path — `todo`
- **T-095** Define production transition architecture (auth, data, caching) — `todo`
- **T-096** Venue account name on user profile (CourtReserve/Synergy name field) — `done`
- **T-097** Ordered waitlist with timed slot offers (30-min expiry, auto-cascade) — `done`
- **T-098** Payment handshake state tracking (pending→sent→confirmed) — `done`
- **T-099** Admin session dashboard (fill %, payment status, court roster export) — `done`
- **T-100** Shareable public session registration page — `done`
- **T-101** One-tap WhatsApp payment nudge from admin dashboard — `done`
- **T-102** Guest / +1 registration (host adds guest's venue name + handles payment) — `in_progress`
- **T-103** Player self-service status page (confirmed / waitlisted position / payment status) — `done`
- **T-104** Player-initiated dropout + automatic waitlist cascade — `done`

## Recently completed
- **T-061** Add empty-state component for no sessions — `done`
- **T-062** Add session list loading/skeleton state if needed — `done`
- **T-075** Render promotion pending state in UI — `done`
- **T-079** Add session list rendering test — `done`
- **T-080** Add session detail rendering test — `done`
- **T-081** Add join/cancel UI interaction test — `done`

## Delivery rule
Every new piece of work should be broken into the smallest practical independently completable unit.

## Active atomic tasks
### App shell
- **T-033** Create app shell route group — `done`
- **T-034** Create shared app layout component — `done`
- **T-035** Create bottom navigation component — `done`
- **T-036** Create placeholder Home tab page — `done`
- **T-037** Create placeholder Sessions tab page — `done`
- **T-038** Create placeholder Profile tab page — `done`
- **T-039** Wire navigation active state — `done`
- **T-040** Add responsive shell styling — `done`

### Local data workflow
- **T-041** Create local seed utility file — `done`
- **T-042** Create seed users dataset — `done`
- **T-043** Create seed groups dataset — `done`
- **T-044** Create seed sessions dataset — `done`
- **T-045** Create seed participants dataset — `done`
- **T-046** Create database init script — `done`
- **T-047** Create database reset script — `done`
- **T-048** Create database seed script — `done`
- **T-049** Add npm script for DB init — `done`
- **T-050** Add npm script for DB reset — `done`
- **T-051** Add npm script for DB seed — `done`
- **T-052** Document local data workflow — `done`

### Session list
- **T-053** Create session list page route — `done`
- **T-054** Create session query helper — `done`
- **T-055** Map roster counts for session cards — `done`
- **T-056** Render session summary card component — `done`
- **T-057** Render session date and time block — `done`
- **T-058** Render session venue block — `done`
- **T-059** Render fill status block — `done`
- **T-060** Render session list page using cards — `done`
- **T-061** Add empty-state component for no sessions — `done`
- **T-062** Add session list loading/skeleton state if needed — `done`

### Session detail and actions
- **T-063** Create session detail route — `done`
- **T-064** Create session detail query helper — `done`
- **T-065** Render session detail header — `done`
- **T-066** Render confirmed roster section — `done`
- **T-067** Render waitlist roster section — `done`
- **T-068** Render cancelled/history section — `done`
- **T-069** Render session notes section — `done`
- **T-070** Add join session server action — `done`
- **T-071** Add cancel session participation server action — `done`
- **T-072** Add join button UI state — `done`
- **T-073** Add cancel button UI state — `done`
- **T-074** Refresh session detail after join/cancel — `done`
- **T-075** Render promotion pending state in UI — `done`
- **T-076** Render status badges for participant rows — `done`
- **T-077** Add mocked current-user context for local flows — `done`
- **T-078** Support switching demo user locally — `done`

### Tests
- **T-079** Add session list rendering test — `done`
- **T-080** Add session detail rendering test — `done`
- **T-081** Add join/cancel UI interaction test — `done`

### Production hardening
- **T-086** Unify auth identity and RSVP actor model — `in_progress`
- **T-087** Replace raw SQLite read layer with shared Drizzle-backed query layer — `todo`
- **T-088** Fix session summary correctness for promoted-pending capacity states — `todo`
- **T-089** Remove route-dependent local app initialization side effects — `todo`
- **T-090** Add schema-based form validation for auth/profile/session actions — `todo`
- **T-091** Add interaction test coverage for RSVP and notices — `todo`
- **T-092** Hide internal demo switching from primary production UX path — `todo`
- **T-093** Improve discovery usefulness with grouping/filter-ready summary structure — `todo`
- **T-094** Tighten auth cookie safety for non-demo production path — `todo`
- **T-095** Define production transition architecture (auth, data, caching) — `todo`

### Player and venue features
- **T-096** Venue account name on user profile (CourtReserve/Synergy name field) — `done`
- **T-097** Ordered waitlist with timed slot offers (30-min expiry, auto-cascade) — `done`
- **T-098** Payment handshake state tracking (pending→sent→confirmed) — `done`
- **T-104** Player-initiated dropout + automatic waitlist cascade — `done`

### Admin features
- **T-099** Admin session dashboard (fill %, payment status, court roster export) — `done`
- **T-100** Shareable public session registration page — `done`
- **T-101** One-tap WhatsApp payment nudge from admin dashboard — `done`
- **T-102** Guest / +1 registration (host adds guest's venue name + handles payment) — `in_progress`
- **T-103** Player self-service status page (confirmed / waitlisted position / payment status) — `done`
