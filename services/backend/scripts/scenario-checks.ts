import 'dotenv/config';

import assert from 'node:assert/strict';
import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

async function scalar<T = unknown>(query: string, params: unknown[] = []) {
  const result = await pool.query(query, params);
  return result.rows[0] ? (Object.values(result.rows[0])[0] as T) : null;
}

async function run() {
  try {
    const sessions = Number(await scalar(`select count(*)::int from sessions`));
    assert.ok(sessions >= 3, 'Expected at least 3 seeded sessions');

    const mondayWaitlist = Number(
      await scalar(`select count(*)::int from session_participants where session_id='session-bgf-monday' and response_status='waitlisted'`)
    );
    assert.equal(mondayWaitlist, 5, 'Expected 5 waitlisted for Monday scenario');

    const fridayPending = Number(
      await scalar(`select count(*)::int from session_participants where session_id='session-bgf-friday' and response_status='promoted_pending'`)
    );
    assert.equal(fridayPending, 2, 'Expected 2 promoted_pending for Friday offer scenario');

    const hasOrderedWaitlist = Number(
      await scalar(
        `select count(*)::int
         from session_participants
         where session_id='session-bgf-friday' and response_status='waitlisted' and waitlist_position is not null`
      )
    );
    assert.ok(hasOrderedWaitlist >= 5, 'Expected ordered waitlist positions on Friday');

    const churnEvents = Number(
      await scalar(`select count(*)::int from session_participant_events where session_id='session-bgf-churn'`)
    );
    assert.ok(churnEvents >= 6, 'Expected rich event history for churn session');

    const guestCount = Number(await scalar(`select count(*)::int from session_guests where session_id='session-bgf-friday'`));
    assert.equal(guestCount, 2, 'Expected 2 guests in Friday guest scenario');

    const notifCount = Number(await scalar(`select count(*)::int from notifications`));
    assert.ok(notifCount >= 3, 'Expected seeded notifications for multiple types');

    console.log('Scenario checks passed.');
    console.log(
      JSON.stringify(
        {
          sessions,
          mondayWaitlist,
          fridayPending,
          churnEvents,
          guestCount,
          notifCount,
        },
        null,
        2
      )
    );
  } finally {
    await pool.end();
  }
}

void run();
