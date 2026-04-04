# ShuttleUp Scenario Matrix

## Purpose
This file lists the high-value real-world scenarios the data model and service layer must support.

## MVP Scenarios

| Scenario | Why it matters | Core entities | Decision |
|---|---|---|---|
| Player joins session with open slot | Basic RSVP flow | sessions, session_participants | confirm immediately |
| Player joins full session | Waitlist is core product value | sessions, session_participants | create waitlisted participant row |
| Confirmed player cancels | Auto-fill replaces chat chaos | session_participants, session_participant_events | promote next eligible waitlisted player |
| Waitlisted player is promoted | Fairness + automation | session_participants, session_participant_events | support both auto-confirm and offer-then-confirm |
| Promoted player accepts | Needed for pending-offer mode | session_participants, session_participant_events | convert promoted_pending to confirmed |
| Player cancels late | Reliability and organizer trust | session_participants | preserve cancellation type + late flag |
| Organizer overrides roster | Real groups need manual control | session_participants, session_participant_events | allow later, but always log actor + reason |
| User belongs to many groups | Common real-world usage | users, groups, group_memberships | membership is separate from user |
| Recurring weekly session | Common badminton scheduling pattern | recurring_session_templates, sessions | template generates instances; instances hold snapshots |
| Session venue changes after RSVPs | Real operational churn | sessions, venues | update instance, preserve event history |

## Later Scenarios

| Scenario | Why it matters | Core entities | Decision |
|---|---|---|---|
| Round generation / court rotation | Core gameplay value later | rounds, matches, match_players | keep separate from RSVP model |
| Evolving player ratings | Skill balancing and quality | player_ratings, rating_events | model separately from profile skill label |
| Payments and refunds | Revenue system | payments, session_participants | keep payment state separate from attendance state |
| Notifications | Reduce chat overhead | notifications, event-driven triggers | derive from domain events |
| Attendance vs RSVP divergence | Real-life check-in/no-show handling | session_participants, attendance extension | separate when execution layer arrives |

## Design Rules
- Current state and event history both matter.
- Session instances must remain truthful even if templates change later.
- Membership, attendance, and payments must not be collapsed into one concept.
- Organizer power is allowed, but invisible power is not.
- Fair queue behavior must be deterministic and auditable.
