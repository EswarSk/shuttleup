import { type Pool } from 'pg';

export type NotificationJobType =
  | 'slot_offer'
  | 'offer_expired'
  | 'payment_request'
  | 'payment_confirmed'
  | 'slot_confirmed';

export async function enqueueNotificationJob(
  pool: Pool,
  input: {
    userId: string;
    type: NotificationJobType;
    title: string;
    body: string;
    actionUrl?: string | null;
    expiresAt?: Date | null;
    payload?: Record<string, unknown> | null;
  }
) {
  await pool.query(
    `insert into notification_jobs (
      id, user_id, type, title, body, action_url, expires_at, payload_json,
      status, attempts, available_at, created_at, updated_at
    ) values ($1,$2,$3,$4,$5,$6,$7,$8,'pending',0,now(),now(),now())`,
    [
      crypto.randomUUID(),
      input.userId,
      input.type,
      input.title,
      input.body,
      input.actionUrl ?? null,
      input.expiresAt ?? null,
      input.payload ? JSON.stringify(input.payload) : null,
    ]
  );
}

export async function processNotificationJobs(pool: Pool, batchSize = 50) {
  const client = await pool.connect();
  let processed = 0;
  try {
    while (processed < batchSize) {
      await client.query('begin');
      const claim = await client.query(
        `select id, user_id, type, title, body, action_url, expires_at
           from notification_jobs
          where status='pending' and available_at <= now()
          order by available_at asc
          limit 1
          for update skip locked`
      );

      const job = claim.rows[0];
      if (!job) {
        await client.query('commit');
        break;
      }

      try {
        await client.query(
          `insert into notifications (
            id, user_id, type, title, body, action_url, expires_at, read_at, created_at
          ) values ($1,$2,$3,$4,$5,$6,$7,null,now())`,
          [crypto.randomUUID(), job.user_id, job.type, job.title, job.body, job.action_url, job.expires_at ?? null]
        );

        await client.query(
          `update notification_jobs
              set status='processed', processed_at=now(), updated_at=now()
            where id=$1`,
          [job.id]
        );
        await client.query('commit');
      } catch (error) {
        const message = error instanceof Error ? error.message : 'Job failed';
        await client.query(
          `update notification_jobs
              set status = case when attempts + 1 >= 5 then 'failed' else 'pending' end,
                  attempts = attempts + 1,
                  available_at = now() + interval '10 seconds',
                  error_message = $2,
                  updated_at = now()
            where id=$1`,
          [job.id, message]
        );
        await client.query('commit');
      }

      processed += 1;
    }
  } finally {
    client.release();
  }
  return { processed };
}

