import 'dotenv/config';

import { Pool } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

const BASE_URL = process.env.LOAD_TEST_BASE_URL ?? 'http://localhost:4000';
const AUTH_COOKIE = process.env.AUTH_COOKIE_NAME ?? 'shuttleup-auth-user';
const CONCURRENCY = Number(process.env.LOAD_TEST_CONCURRENCY ?? 1000);
const REQUEST_TIMEOUT_MS = Number(process.env.LOAD_TEST_REQUEST_TIMEOUT_MS ?? 20000);
const SESSION_ID = 'session-load-1000';
const GROUP_ID = process.env.DEFAULT_GROUP_ID ?? 'group-bgf';

function p(percentile: number, values: number[]) {
  if (values.length === 0) return 0;
  const sorted = [...values].sort((a, b) => a - b);
  const idx = Math.min(sorted.length - 1, Math.max(0, Math.floor((percentile / 100) * sorted.length)));
  return sorted[idx]!;
}

async function setup() {
  const client = await pool.connect();
  try {
    await client.query('begin');

    await client.query(`delete from session_participant_events where session_id = $1`, [SESSION_ID]);
    await client.query(`delete from session_participants where session_id = $1`, [SESSION_ID]);
    await client.query(`delete from session_guests where session_id = $1`, [SESSION_ID]);
    await client.query(`delete from sessions where id = $1`, [SESSION_ID]);
    await client.query(`delete from user_credentials where user_id like 'user-load-%'`);
    await client.query(`delete from users where id like 'user-load-%'`);

    await client.query(
      `insert into sessions (
        id, group_id, venue_id, title, session_date, start_at, end_at, timezone, session_type,
        max_players, courts_booked, cost_per_player, waitlist_mode, auto_promote_enabled,
        notes, session_status, created_by_user_id, payment_amount_cents, payment_recipient_name, payment_recipient_zelle,
        created_at, updated_at
      ) values (
        $1,$2,null,'Load Test Session',now()::date + interval '1 day', now() + interval '1 day', now() + interval '1 day 2 hours',
        'America/Los_Angeles','doubles',65,10,20,'auto_confirm',true,
        '1000 concurrent join load test','upcoming',null,2000,'Load Organizer','000-000-0000', now(), now()
      )`,
      [SESSION_ID, GROUP_ID]
    );

    for (let i = 1; i <= CONCURRENCY; i++) {
      const userId = `user-load-${String(i).padStart(4, '0')}`;
      const fullName = `Load User ${i}`;
      await client.query(
        `insert into users (id, full_name, email, skill_level, status, created_at, updated_at)
         values ($1,$2,$3,'intermediate','active',now(),now())`,
        [userId, fullName, `${userId}@example.com`]
      );
    }

    await client.query('commit');
  } catch (error) {
    await client.query('rollback');
    throw error;
  } finally {
    client.release();
  }
}

async function runLoad() {
  const latencies: number[] = [];
  let ok = 0;
  let fail = 0;
  const failures: Array<{ status: number; body: string }> = [];

  const startedAt = Date.now();
  const requests = Array.from({ length: CONCURRENCY }, async (_, idx) => {
    const userId = `user-load-${String(idx + 1).padStart(4, '0')}`;
    const t0 = performance.now();
    try {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
      const response = await fetch(`${BASE_URL}/api/sessions/${SESSION_ID}/join`, {
        method: 'POST',
        headers: {
          cookie: `${AUTH_COOKIE}=${userId}`,
        },
        signal: controller.signal,
      });
      clearTimeout(timer);
      const t1 = performance.now();
      latencies.push(t1 - t0);
      if (response.ok) {
        ok += 1;
      } else {
        fail += 1;
        failures.push({ status: response.status, body: await response.text() });
      }
    } catch (error) {
      const t1 = performance.now();
      latencies.push(t1 - t0);
      fail += 1;
      failures.push({ status: 0, body: error instanceof Error ? error.message : 'request failed' });
    }
  });

  await Promise.all(requests);
  const elapsedMs = Date.now() - startedAt;

  const counts = await pool.query(
    `select
      count(*) filter (where response_status='confirmed')::int as confirmed_count,
      count(*) filter (where response_status='waitlisted')::int as waitlisted_count,
      count(*)::int as total_rows
     from session_participants
     where session_id=$1`,
    [SESSION_ID]
  );
  const row = counts.rows[0] ?? { confirmed_count: 0, waitlisted_count: 0, total_rows: 0 };

  return {
    concurrency: CONCURRENCY,
    elapsedMs,
    ok,
    fail,
    httpRps: Number(((CONCURRENCY / Math.max(1, elapsedMs)) * 1000).toFixed(2)),
    p50Ms: Number(p(50, latencies).toFixed(2)),
    p95Ms: Number(p(95, latencies).toFixed(2)),
    p99Ms: Number(p(99, latencies).toFixed(2)),
    maxMs: Number(Math.max(...latencies, 0).toFixed(2)),
    db: {
      confirmed: Number(row.confirmed_count),
      waitlisted: Number(row.waitlisted_count),
      totalRows: Number(row.total_rows),
      capacity: 65,
      overbooked: Number(row.confirmed_count) > 65,
    },
    sampleFailures: failures.slice(0, 5),
    requestTimeoutMs: REQUEST_TIMEOUT_MS,
  };
}

async function main() {
  const health = await fetch(`${BASE_URL}/api/health`).catch(() => null);
  if (!health || !health.ok) {
    console.error(`Backend not reachable at ${BASE_URL}. Start backend first.`);
    process.exit(1);
  }

  console.log(`Preparing load test data for ${CONCURRENCY} concurrent joins...`);
  await setup();

  console.log(`Running ${CONCURRENCY} concurrent join requests...`);
  const result = await runLoad();
  console.log(JSON.stringify(result, null, 2));

  if (result.db.overbooked) {
    console.error('Overbooking detected: confirmed exceeds capacity');
    process.exitCode = 2;
  }
}

void main()
  .catch((error) => {
    console.error('Load test failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
