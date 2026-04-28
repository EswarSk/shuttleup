import 'dotenv/config';

import { serve } from '@hono/node-server';

import app from './index';
import { processNotificationJobs } from './queue';
import { Pool } from 'pg';

const port = Number(process.env.PORT ?? 4000);
const host = process.env.HOST ?? '0.0.0.0';
const queuePollMs = Number(process.env.NOTIFICATION_QUEUE_POLL_MS ?? 3000);
const workerEnabled = process.env.NOTIFICATION_WORKER_ENABLED !== 'false';
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

serve(
  {
    fetch: app.fetch,
    port,
    hostname: host,
  },
  (info) => {
    console.log(`ShuttleUp backend listening on http://${info.address}:${info.port}`);
  }
);

if (workerEnabled) {
  setInterval(async () => {
    try {
      await processNotificationJobs(pool, 100);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'notification worker failed';
      console.error('[notification-worker]', message);
    }
  }, queuePollMs);
}
