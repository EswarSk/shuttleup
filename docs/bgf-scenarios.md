# BGF Friday — WhatsApp Research Scenarios

Source: BGF- Friday WhatsApp group (120363402888512520@g.us), April 17–25 2026.
~80 players, 20 courts, 2-3 volunteer admins, weekly Friday 8–10pm sessions.

---

## S1 — Two-tier Registration

Admin opens CourtReserve event link (cap: 48). Once full, opens WhatsApp poll for remaining courts.

```
Admin: "Opening registration link. Link accepts 48. After full, poll for regular booking."
Admin: [posts updates every ~12hrs] "32 registered, 16 to go" → "38" → "42" → "46" → "Full."
Admin: "Starting regular poll. Please vote only if not registered above."
```

Pain: Dual tracks with different identity, payment, check-in. Admin loses track of who's on which track. ("event registration or court??" asked on game day)

---

## S2 — Manual Waitlist / Race Condition

No ordered waitlist. Admin manages from memory. On game day, dropout triggers a cascade:

```
14:22 — Player A: "Dropping out. Next on waitlist take my spot."
14:24 — Admin: "@PlayerB wanna take it?"
14:31 — Player B: "Yes"
16:58 — Player C: "Am I next on waitlist? Can I take the spot?"
17:08 — Admin: "@PlayerC ??"
17:09 — Admin: "Sorry my bad. @PlayerD was on waitlist. Next is you."  ← wrong order
17:11 — Admin: "Yes" [to PlayerD]
19:29 — Admin: "@PlayerC is waiting" [another slot opened]
19:31 — Player C: "Sorry, too late, I made other plans"  ← 30min before session
19:32 — Admin: "@PlayerE" [cascades again]
```

Pain: Admin error on queue order, 90-min cascade before 8pm session, courts risk going unfilled.

---

## S3 — Name Mismatch (CourtReserve/Synergy Account Name)

Venue requires exact account name for check-in. WhatsApp display name ≠ CourtReserve name.

```
Admin: "Please provide full names as per Synergy account"
Player: "Can you replace my name with Fareen's — synergy account: Fareen"
Player: "This is the wrong Akshay. You need Akshay G Menon."
Admin: "Siddharth synergy name?"  [waiting, no response]
```

Pain: 3-5 separate name-correction threads per session. Admin cannot book court without confirmed name. Guests add another layer (host relays guest's name).

---

## S4 — Scattered Payment

No single payment flow. Each slot transfer = new ad-hoc payment instruction.

```
11:18 — Admin: "Have your +1 check in against this name and Zelle him $20"
15:00 — Player: "Please Zelle to 630-785-7230 Tejas"
15:51 — Player: "Sent"
17:16 — Player: "Sent Swati.."
17:27 — Player: "Received thanks"
19:32 — Player: "I can Zelle Rohit"
```

Pain: Different recipient per slot transfer. No admin visibility into who's paid. Guests/late joiners don't know who to pay or how much.

---

## S5 — Court Assignment (Admin Manual Work)

Admin manually groups players into courts mid-week and posts roster into WhatsApp.

```
Admin: "For court 10: Eswara Vegi, Eswara Vegi (+1), Ravi Kiran, Ravi Kiran (+1)
        For court 11: [admin name], Siddharth, Siddharth+1, Akshay Menon
        For court 12 [admin2]: Kedar Marathe, Salil K, KP, Amritha Pritam ..."
```

Pain: Single point of failure. Admin burnout. Any name error discovered at venue.

---

## S6 — Status Spam / Broadcast Noise

```
Apr 17: "Opening registration"
Apr 18: "32 registered, 16 to go"
Apr 18: "35 registered, 13 to go"
Apr 18: "36 registered, 12 to go"
Apr 18: "38 registered, 10 to go"
Apr 19: "42 registered, 6 to go"
Apr 19: "46 registered, 2 to go"
Apr 19: "Full. Starting poll."
Apr 21: "7 more spots"
Apr 21: "3 more spots"
Apr 21: "Full. 80 players, 20 courts."
```

Pain: 10+ broadcast messages over 5 days. Players mute group and miss critical day-of messages (court numbers, payment instructions).

---

## Key Numbers

| Metric | Value |
|---|---|
| Total players per session | ~80 |
| Courts | 20 (4 players each) |
| Event link capacity | 48 |
| Poll/regular booking capacity | 16–32 |
| Session time | Friday 8–10pm |
| Typical registration window | Monday–Thursday |
| Parallel BGF groups | 6 (Mon, Tue-Thu, Wed, Fri, Sat, Sun) |
