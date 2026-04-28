import { Hono } from 'hono';
import { getCookie, setCookie } from 'hono/cookie';
import { cors } from 'hono/cors';
import { Pool, type PoolClient } from 'pg';
import { enqueueNotificationJob } from './queue';

const AUTH_COOKIE = process.env.AUTH_COOKIE_NAME ?? 'shuttleup-auth-user';
const COOKIE_SECURE = process.env.AUTH_COOKIE_SECURE === 'true';
const COOKIE_SAME_SITE = (process.env.AUTH_COOKIE_SAME_SITE ?? 'Lax') as 'Lax' | 'Strict' | 'None';
const COOKIE_DOMAIN = process.env.AUTH_COOKIE_DOMAIN?.trim() || undefined;
const TZ_DEFAULT = process.env.DEFAULT_TIMEZONE ?? 'America/Los_Angeles';
const ORIGIN = process.env.FRONTEND_ORIGIN ?? '*';

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.PGSSL === 'disable' ? false : undefined,
});

const app = new Hono();

app.use(
  '/api/*',
  cors({
    origin: ORIGIN,
    credentials: true,
    allowMethods: ['GET', 'POST', 'PATCH', 'PUT', 'DELETE', 'OPTIONS'],
    allowHeaders: ['Content-Type', 'Authorization'],
  })
);

function safeErrorMessage(message: unknown, fallback = 'Internal server error') {
  if (typeof message === 'string' && message.trim()) return message;
  return fallback;
}

function jsonError(message: unknown, status = 400) {
  return new Response(JSON.stringify({ error: safeErrorMessage(message) }), {
    status,
    headers: { 'content-type': 'application/json' },
  });
}

type AppContext = Parameters<Parameters<typeof app.get>[1]>[0];

async function getCurrentUserId(c: AppContext): Promise<string | null> {
  return getCookie(c, AUTH_COOKIE) ?? null;
}

async function requireUserId(c: AppContext): Promise<string | Response> {
  const userId = await getCurrentUserId(c);
  if (!userId) return jsonError('Unauthorized', 401);
  return userId;
}

async function runInTx<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

function toIso(value: Date | string | null | undefined) {
  if (!value) return null;
  const date = typeof value === 'string' ? new Date(value) : value;
  return Number.isNaN(date.getTime()) ? null : date.toISOString();
}

app.get('/api/health', (c) =>
  c.json({
    ok: true,
    service: 'shuttleup-backend',
    now: new Date().toISOString(),
  })
);

app.post('/api/auth/sign-in', async (c) => {
  const body = await c.req.json().catch(() => null) as { email?: string; password?: string } | null;
  const email = String(body?.email ?? '').trim().toLowerCase();
  const password = String(body?.password ?? '');
  if (!email || !password) return jsonError('Invalid email or password.', 401);

  const credential = await pool.query(
    `select uc.user_id
       from user_credentials uc
       join users u on u.id = uc.user_id
      where lower(u.email) = $1 and uc.password_plain = $2
      limit 1`,
    [email, password]
  );

  const userId = credential.rows[0]?.user_id as string | undefined;
  if (!userId) return jsonError('Invalid email or password.', 401);

  setCookie(c, AUTH_COOKIE, userId, {
    path: '/',
    httpOnly: true,
    sameSite: COOKIE_SAME_SITE,
    secure: COOKIE_SECURE,
    domain: COOKIE_DOMAIN,
  });

  return c.json({
    data: {
      userId,
      next: { onboardingRequired: false },
    },
  });
});

app.post('/api/auth/sign-up', (c) =>
  c.json(
    {
      error: {
        code: 'SIGN_UP_DISABLED_IN_TEST_MODE',
        message: 'Sign-up is disabled in this build.',
      },
    },
    400
  )
);

app.post('/api/auth/onboarding', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const body = await c.req.json().catch(() => ({})) as { skillLevel?: string; venueAccountName?: string };
  const skill = ['beginner', 'intermediate', 'advanced', 'competitive'].includes(String(body.skillLevel))
    ? body.skillLevel
    : null;
  const venueAccountName = typeof body.venueAccountName === 'string' ? body.venueAccountName.trim() : null;

  await pool.query(
    `update users
        set skill_level = coalesce($1, skill_level),
            venue_account_name = coalesce($2, venue_account_name),
            updated_at = now()
      where id = $3`,
    [skill, venueAccountName, userId]
  );

  return c.json({ ok: true, redirectTo: '/app' });
});

app.get('/api/profile/me', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const result = await pool.query(
    `select id, full_name, email, avatar_url, skill_level, status, venue_account_name
       from users
      where id = $1`,
    [userId]
  );
  const row = result.rows[0];
  if (!row) return jsonError('Unauthorized', 401);
  return c.json({
    user: {
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      avatarUrl: row.avatar_url,
      skillLevel: row.skill_level,
      status: row.status,
      venueAccountName: row.venue_account_name,
    },
  });
});

app.get('/api/profile', async (c) => app.fetch(new Request(new URL('/api/profile/me', c.req.url), { headers: c.req.raw.headers })));

app.post('/api/profile', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const body = await c.req.json().catch(() => ({})) as {
    fullName?: string;
    skillLevel?: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
    venueAccountName?: string;
  };
  const fullName = String(body.fullName ?? '').trim();
  if (!fullName) return jsonError('Full name cannot be empty.', 400);
  const skill = ['beginner', 'intermediate', 'advanced', 'competitive'].includes(String(body.skillLevel))
    ? body.skillLevel
    : 'intermediate';
  const venueAccountName = typeof body.venueAccountName === 'string' ? body.venueAccountName.trim() : null;

  await pool.query(
    `update users
        set full_name = $1,
            skill_level = $2,
            venue_account_name = $3,
            updated_at = now()
      where id = $4`,
    [fullName, skill, venueAccountName, userId]
  );
  return c.json({ ok: true, redirectTo: '/app/profile?notice=Profile%20updated.' });
});

app.get('/api/notifications', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const rows = await pool.query(
    `select id, type, title, body, action_url, expires_at, read_at
       from notifications
      where user_id = $1
      order by created_at desc
      limit 200`,
    [userId]
  );
  return c.json({
    notifications: rows.rows.map((row) => ({
      id: row.id,
      type: row.type,
      title: row.title,
      body: row.body,
      action_url: row.action_url,
      expires_at: toIso(row.expires_at),
      read_at: toIso(row.read_at),
    })),
  });
});

app.patch('/api/notifications', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const body = await c.req.json().catch(() => null) as { id?: string } | null;
  if (!body?.id) return jsonError('Missing or invalid notification id', 400);
  await pool.query(`update notifications set read_at = now() where id = $1 and user_id = $2`, [body.id, userId]);
  return c.json({ ok: true });
});

app.patch('/api/notifications/read-all', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  await pool.query(`update notifications set read_at = now() where user_id = $1 and read_at is null`, [userId]);
  return c.json({ ok: true });
});

async function getSessionSummaries() {
  const rows = await pool.query(
    `select s.id, s.title, s.timezone, s.start_at, s.end_at, s.session_date, s.max_players, s.courts_booked,
            s.cost_per_player, s.waitlist_mode, s.session_status, s.notes, v.name as venue_name, v.address as venue_address,
            coalesce(count(*) filter (where sp.response_status in ('confirmed','promoted_pending')),0) as participant_confirmed,
            coalesce(count(*) filter (where sp.response_status = 'waitlisted'),0) as waitlist_count,
            coalesce(count(*) filter (where sp.response_status = 'promoted_pending'),0) as pending_promotion_count
       from sessions s
       left join venues v on v.id = s.venue_id
       left join session_participants sp on sp.session_id = s.id
      group by s.id, v.name, v.address
      order by s.start_at asc`
  );

  const guests = await pool.query(`select session_id, count(*)::int as guest_count from session_guests group by session_id`);
  const guestMap = new Map<string, number>(guests.rows.map((r) => [r.session_id as string, Number(r.guest_count)]));

  const names = await pool.query(
    `select sp.session_id, u.full_name
       from session_participants sp
       join users u on u.id = sp.user_id
      where sp.response_status = 'confirmed'`
  );
  const namesMap = new Map<string, string[]>();
  for (const row of names.rows) {
    const arr = namesMap.get(row.session_id as string) ?? [];
    arr.push(row.full_name as string);
    namesMap.set(row.session_id as string, arr);
  }

  return rows.rows.map((row) => {
    const guestCount = guestMap.get(row.id as string) ?? 0;
    const participantConfirmed = Number(row.participant_confirmed ?? 0);
    return {
      id: row.id,
      title: row.title,
      timezone: row.timezone,
      startAt: toIso(row.start_at),
      endAt: toIso(row.end_at),
      sessionDate: toIso(row.session_date),
      maxPlayers: Number(row.max_players),
      courtsBooked: Number(row.courts_booked),
      costPerPlayer: Number(row.cost_per_player),
      waitlistMode: row.waitlist_mode,
      sessionStatus: row.session_status,
      notes: row.notes,
      venueName: row.venue_name,
      venueAddress: row.venue_address,
      confirmedCount: participantConfirmed + guestCount,
      waitlistCount: Number(row.waitlist_count ?? 0),
      pendingPromotionCount: Number(row.pending_promotion_count ?? 0),
      confirmedNames: namesMap.get(row.id as string) ?? [],
    };
  });
}

app.get('/api/sessions/list', async (c) => c.json({ sessions: await getSessionSummaries() }));

app.post('/api/sessions', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('Invalid request body', 400);
  const title = String(body.title ?? '').trim();
  const date = String(body.date ?? '');
  const startTime = String(body.startTime ?? '');
  const endTime = String(body.endTime ?? '');
  if (!title) return jsonError('Add a session title before publishing.', 400);
  if (!date || !startTime || !endTime) return jsonError('Date, start time, and end time are required.', 400);
  const startAt = new Date(`${date}T${startTime}:00`);
  const endAt = new Date(`${date}T${endTime}:00`);
  const sessionDate = new Date(`${date}T00:00:00`);
  if (Number.isNaN(startAt.getTime()) || Number.isNaN(endAt.getTime())) return jsonError('Enter a valid date and time range.', 400);
  if (endAt <= startAt) return jsonError('End time must be after start time.', 400);

  const groupId = String(process.env.DEFAULT_GROUP_ID ?? '').trim();
  if (!groupId) return jsonError('DEFAULT_GROUP_ID is not configured.', 500);

  const id = crypto.randomUUID();
  await pool.query(
    `insert into sessions (
      id, group_id, venue_id, title, session_date, start_at, end_at, timezone, session_type,
      max_players, courts_booked, cost_per_player, waitlist_mode, auto_promote_enabled,
      notes, session_status, created_by_user_id, payment_amount_cents, payment_recipient_name, payment_recipient_zelle, created_at, updated_at
    ) values (
      $1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,true,$14,'upcoming',$15,$16,$17,$18,now(),now()
    )`,
    [
      id,
      groupId,
      body.venueId ? String(body.venueId) : null,
      title,
      sessionDate,
      startAt,
      endAt,
      TZ_DEFAULT,
      String(body.sessionType ?? 'doubles'),
      Number(body.maxPlayers ?? 8),
      Number(body.courtsBooked ?? 2),
      Number(body.costPerPlayer ?? 0),
      String(body.waitlistMode ?? 'auto_confirm'),
      body.notes ? String(body.notes) : null,
      userId,
      Number(body.costPerPlayer ?? 0) > 0 ? Number(body.costPerPlayer ?? 0) * 100 : null,
      body.paymentRecipientName ? String(body.paymentRecipientName) : null,
      body.paymentRecipientZelle ? String(body.paymentRecipientZelle) : null,
    ]
  );

  return c.json({ ok: true, sessionId: id, redirectTo: `/app/sessions/${id}?notice=Session%20created.` });
});

app.get('/api/sessions/:sessionId/public', async (c) => {
  const sessionId = c.req.param('sessionId');
  const sessionRes = await pool.query(`select * from sessions where id = $1`, [sessionId]);
  const session = sessionRes.rows[0];
  if (!session) return jsonError('Session not found', 404);
  const counts = await pool.query(
    `select
      count(*) filter (where response_status='confirmed')::int as confirmed_count,
      count(*) filter (where response_status='waitlisted')::int as waitlist_count
     from session_participants where session_id=$1`,
    [sessionId]
  );
  const guests = await pool.query(`select count(*)::int as guest_count from session_guests where session_id=$1`, [sessionId]);
  const confirmed = Number(counts.rows[0]?.confirmed_count ?? 0);
  const waitlisted = Number(counts.rows[0]?.waitlist_count ?? 0);
  const guestCount = Number(guests.rows[0]?.guest_count ?? 0);
  const spotsRemaining = Math.max(0, Number(session.max_players) - confirmed - guestCount);
  const status = spotsRemaining > 0 ? 'open' : waitlisted > 0 ? 'waitlist_open' : 'full';
  return c.json({
    name: session.title,
    date: toIso(session.session_date),
    time: toIso(session.start_at),
    spots_remaining: spotsRemaining,
    waitlist_depth: waitlisted,
    status,
  });
});

app.get('/api/sessions/:sessionId', async (c) => {
  const sessionId = c.req.param('sessionId');
  const sessionRes = await pool.query(
    `select s.*, v.name as venue_name, v.address as venue_address
       from sessions s left join venues v on v.id = s.venue_id
      where s.id = $1`,
    [sessionId]
  );
  const session = sessionRes.rows[0];
  if (!session) return jsonError('Session not found', 404);
  const participants = await pool.query(
    `select sp.id, sp.user_id, u.full_name, u.skill_level, sp.response_status, sp.waitlist_position,
            sp.offer_expires_at, sp.confirmed_at, sp.waitlisted_at, sp.cancelled_at, sp.late_cancel_flag
       from session_participants sp
       join users u on u.id = sp.user_id
      where sp.session_id=$1
        and sp.response_status in ('confirmed','waitlisted','promoted_pending','cancelled','no_show')
      order by sp.waitlist_position asc nulls last, u.full_name asc`,
    [sessionId]
  );
  const guestRes = await pool.query(`select count(*)::int as guest_count from session_guests where session_id=$1`, [sessionId]);
  const rows = participants.rows.map((row) => ({
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    skillLevel: row.skill_level,
    responseStatus: row.response_status,
    waitlistPosition: row.waitlist_position,
    offerExpiresAt: row.offer_expires_at,
    confirmedAt: toIso(row.confirmed_at),
    waitlistedAt: toIso(row.waitlisted_at),
    cancelledAt: toIso(row.cancelled_at),
    lateCancelFlag: row.late_cancel_flag,
  }));

  return c.json({
    session: {
      id: session.id,
      title: session.title,
      timezone: session.timezone,
      startAt: toIso(session.start_at),
      endAt: toIso(session.end_at),
      sessionDate: toIso(session.session_date),
      maxPlayers: Number(session.max_players),
      courtsBooked: Number(session.courts_booked),
      costPerPlayer: Number(session.cost_per_player),
      paymentAmountCents: session.payment_amount_cents,
      paymentRecipientName: session.payment_recipient_name,
      paymentRecipientZelle: session.payment_recipient_zelle,
      waitlistMode: session.waitlist_mode,
      sessionType: session.session_type,
      sessionStatus: session.session_status,
      notes: session.notes,
      venueId: session.venue_id,
      venueName: session.venue_name,
      venueAddress: session.venue_address,
      createdByUserId: session.created_by_user_id,
      guestCount: Number(guestRes.rows[0]?.guest_count ?? 0),
      confirmed: rows.filter((p) => p.responseStatus === 'confirmed'),
      waitlisted: rows.filter((p) => p.responseStatus === 'waitlisted'),
      promotionPending: rows.filter((p) => p.responseStatus === 'promoted_pending'),
      history: rows.filter((p) => p.responseStatus === 'cancelled' || p.responseStatus === 'no_show'),
    },
  });
});

app.patch('/api/sessions/:sessionId', async (c) => {
  const sessionId = c.req.param('sessionId');
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionRes = await pool.query(`select id, created_by_user_id from sessions where id=$1`, [sessionId]);
  const session = sessionRes.rows[0];
  if (!session) return jsonError('Session not found', 404);
  if (session.created_by_user_id !== userId) return jsonError('Forbidden', 403);
  const body = await c.req.json().catch(() => null) as Record<string, unknown> | null;
  if (!body) return jsonError('Invalid JSON body', 400);

  await pool.query(
    `update sessions set
      title = $1, venue_id = $2, session_date = $3, start_at = $4, end_at = $5,
      session_type = $6, waitlist_mode = $7, max_players = $8, courts_booked = $9,
      cost_per_player = $10, payment_amount_cents = $11, payment_recipient_name = $12,
      payment_recipient_zelle = $13, notes = $14, updated_at = now()
     where id = $15`,
    [
      String(body.title ?? ''),
      body.venueId ? String(body.venueId) : null,
      body.date ? new Date(`${String(body.date)}T00:00:00`) : null,
      body.date && body.startTime ? new Date(`${String(body.date)}T${String(body.startTime)}:00`) : null,
      body.date && body.endTime ? new Date(`${String(body.date)}T${String(body.endTime)}:00`) : null,
      String(body.sessionType ?? 'doubles'),
      String(body.waitlistMode ?? 'auto_confirm'),
      Number(body.maxPlayers ?? 8),
      Number(body.courtsBooked ?? 2),
      Number(body.costPerPlayer ?? 0),
      Number(body.costPerPlayer ?? 0) > 0 ? Number(body.costPerPlayer ?? 0) * 100 : null,
      body.paymentRecipientName ? String(body.paymentRecipientName) : null,
      body.paymentRecipientZelle ? String(body.paymentRecipientZelle) : null,
      body.notes ? String(body.notes) : null,
      sessionId,
    ]
  );

  return c.json({ ok: true });
});

async function promoteNextWaitlistedParticipant(client: PoolClient, sessionId: string, actorUserId: string | null) {
  const sessionRes = await client.query(`select * from sessions where id=$1 for update`, [sessionId]);
  const session = sessionRes.rows[0];
  if (!session || !session.auto_promote_enabled) return null;
  const nextRes = await client.query(
    `select id, user_id
       from session_participants
      where session_id=$1 and response_status='waitlisted'
      order by promotion_rank asc nulls first, waitlist_position asc nulls last, waitlisted_at asc nulls last
      limit 1
      for update`,
    [sessionId]
  );
  const next = nextRes.rows[0];
  if (!next) return null;
  const isOffer = session.waitlist_mode === 'offer_then_confirm';
  const offerToken = isOffer ? crypto.randomUUID() : null;
  const offerExpiresAt = isOffer ? Math.floor(Date.now() / 1000) + 1800 : null;
  await client.query(
    `update session_participants
        set response_status=$1, waitlist_position=null, promotion_expires_at=$2, offer_token=$3, offer_expires_at=$4,
            confirmed_at=$5, responded_at=now(), source='system', updated_at=now()
      where id=$6`,
    [
      isOffer ? 'promoted_pending' : 'confirmed',
      isOffer && session.promotion_window_minutes
        ? new Date(Date.now() + Number(session.promotion_window_minutes) * 60 * 1000)
        : null,
      offerToken,
      offerExpiresAt,
      isOffer ? null : new Date(),
      next.id,
    ]
  );
  await client.query(
    `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
     values ($1,$2,$3,$4,'promoted',$5,now())`,
    [crypto.randomUUID(), next.id, sessionId, actorUserId, JSON.stringify({ mode: session.waitlist_mode })]
  );
  if (!isOffer) {
    await client.query(
      `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
       values ($1,$2,$3,$4,'confirmed',$5,now())`,
      [crypto.randomUUID(), next.id, sessionId, actorUserId, JSON.stringify({ source: 'auto_promotion' })]
    );
    await enqueueNotificationJob(pool, {
      userId: next.user_id as string,
      type: 'slot_confirmed',
      title: 'You are confirmed',
      body: `You've been confirmed for "${session.title}".`,
      actionUrl: `/app/sessions/${sessionId}`,
    });
  } else {
    await enqueueNotificationJob(pool, {
      userId: next.user_id as string,
      type: 'slot_offer',
      title: 'Spot available!',
      body: `A spot opened for "${session.title}". Accept within 30 minutes.`,
      actionUrl: `/app/sessions/${sessionId}`,
      expiresAt: offerExpiresAt ? new Date(offerExpiresAt * 1000) : null,
      payload: { sessionId, participantId: next.id, mode: 'offer_then_confirm' },
    });
  }
  return { participantId: next.id, userId: next.user_id, status: isOffer ? 'promoted_pending' : 'confirmed' };
}

async function expireStaleOffers(sessionId?: string, existingClient?: PoolClient) {
  const ownClient = !existingClient;
  const client = existingClient ?? (await pool.connect());
  try {
    if (ownClient) await client.query('begin');
    const staleOffers = await client.query(
      `select id, session_id, user_id
         from session_participants
        where response_status='promoted_pending'
          and offer_expires_at is not null
          and offer_expires_at < extract(epoch from now())::bigint
          ${sessionId ? 'and session_id = $1' : ''}
        for update skip locked`,
      sessionId ? [sessionId] : []
    );

    for (const stale of staleOffers.rows) {
      const wl = await client.query(
        `select coalesce(max(waitlist_position),0)::int as max
           from session_participants
          where session_id=$1`,
        [stale.session_id]
      );
      const newPosition = Number(wl.rows[0]?.max ?? 0) + 1;
      await client.query(
        `update session_participants
            set response_status='waitlisted',
                waitlist_position=$2,
                waitlisted_at=now(),
                promotion_expires_at=null,
                offer_token=null,
                offer_expires_at=null,
                updated_at=now()
          where id=$1`,
        [stale.id, newPosition]
      );
      await client.query(
        `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, created_at)
         values ($1,$2,$3,null,'promotion_expired',now())`,
        [crypto.randomUUID(), stale.id, stale.session_id]
      );
      await enqueueNotificationJob(pool, {
        userId: stale.user_id as string,
        type: 'offer_expired',
        title: 'Spot offer expired',
        body: 'Your slot offer expired and you were returned to the waitlist.',
        actionUrl: `/app/sessions/${stale.session_id}`,
      });
      await promoteNextWaitlistedParticipant(client, stale.session_id as string, null);
    }

    if (ownClient) await client.query('commit');
    return { expired: staleOffers.rows.length };
  } catch (error) {
    if (ownClient) await client.query('rollback');
    throw error;
  } finally {
    if (ownClient) client.release();
  }
}

app.post('/api/sessions/:sessionId/join', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');

  await runInTx(async (client) => {
    await expireStaleOffers(sessionId, client);
    const sessionRes = await client.query(`select * from sessions where id=$1 for update`, [sessionId]);
    const session = sessionRes.rows[0];
    if (!session) throw new Error('Session not found');

    const counts = await client.query(
      `select
          count(*) filter (where response_status in ('confirmed','promoted_pending'))::int as confirmed_count
       from session_participants where session_id=$1`,
      [sessionId]
    );
    const guestCountRes = await client.query(`select count(*)::int as guest_count from session_guests where session_id=$1`, [sessionId]);
    const confirmed = Number(counts.rows[0]?.confirmed_count ?? 0);
    const guestCount = Number(guestCountRes.rows[0]?.guest_count ?? 0);
    const hasCapacity = confirmed + guestCount < Number(session.max_players);
    const nextStatus = hasCapacity ? 'confirmed' : 'waitlisted';
    let waitlistPosition: number | null = null;
    if (!hasCapacity) {
      const wl = await client.query(`select coalesce(max(waitlist_position),0)::int as max from session_participants where session_id=$1`, [sessionId]);
      waitlistPosition = Number(wl.rows[0]?.max ?? 0) + 1;
    }
    const existingRes = await client.query(`select id from session_participants where session_id=$1 and user_id=$2 for update`, [sessionId, userId]);
    const existing = existingRes.rows[0];
    if (existing) {
      await client.query(
        `update session_participants
            set response_status=$1, waitlist_position=$2, waitlisted_at=$3, promotion_expires_at=null, responded_at=now(),
                confirmed_at=$4, cancelled_at=null, cancellation_type=null, late_cancel_flag=false, source='self_service', updated_at=now()
          where id=$5`,
        [nextStatus, waitlistPosition, waitlistPosition ? new Date() : null, hasCapacity ? new Date() : null, existing.id]
      );
      await client.query(
        `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
         values ($1,$2,$3,$4,$5,$6,now())`,
        [
          crypto.randomUUID(),
          existing.id,
          sessionId,
          userId,
          hasCapacity ? 'confirmed' : 'rejoined',
          JSON.stringify({ status: nextStatus }),
        ]
      );
    } else {
      const participantId = crypto.randomUUID();
      await client.query(
        `insert into session_participants (
          id, session_id, user_id, response_status, waitlist_position, waitlisted_at, responded_at, confirmed_at, source, payment_status, created_at, updated_at
        ) values ($1,$2,$3,$4,$5,$6,now(),$7,'self_service','pending',now(),now())`,
        [participantId, sessionId, userId, nextStatus, waitlistPosition, waitlistPosition ? new Date() : null, hasCapacity ? new Date() : null]
      );
      await client.query(
        `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
         values ($1,$2,$3,$4,$5,$6,now())`,
        [crypto.randomUUID(), participantId, sessionId, userId, hasCapacity ? 'confirmed' : 'joined_waitlist', JSON.stringify({ status: nextStatus })]
      );
    }
  });

  return c.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=You%20joined%20the%20session.` });
});

app.post('/api/sessions/:sessionId/cancel', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  await runInTx(async (client) => {
    await expireStaleOffers(sessionId, client);
    const participantRes = await client.query(
      `select * from session_participants where session_id=$1 and user_id=$2 for update`,
      [sessionId, userId]
    );
    const participant = participantRes.rows[0];
    if (!participant) throw new Error('Participant not found');
    await client.query(
      `update session_participants
          set response_status='cancelled', cancelled_at=now(), cancellation_type='early', late_cancel_flag=false,
              promotion_expires_at=null, updated_at=now()
        where id=$1`,
      [participant.id]
    );
    await client.query(
      `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
       values ($1,$2,$3,$4,'cancelled',$5,now())`,
      [crypto.randomUUID(), participant.id, sessionId, userId, JSON.stringify({ previousStatus: participant.response_status })]
    );
    await client.query(`delete from session_guests where session_id=$1 and host_user_id=$2`, [sessionId, userId]);
    if (participant.response_status === 'confirmed' || participant.response_status === 'promoted_pending') {
      await promoteNextWaitlistedParticipant(client, sessionId, userId);
    }
  });
  return c.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=Your%20RSVP%20was%20removed.` });
});

app.post('/api/sessions/:sessionId/decline-offer', async (c) => app.fetch(new Request(new URL(`/api/sessions/${c.req.param('sessionId')}/cancel`, c.req.url), { method: 'POST', headers: c.req.raw.headers })));

app.post('/api/sessions/:sessionId/accept-offer', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  await runInTx(async (client) => {
    const participantRes = await client.query(
      `select * from session_participants where session_id=$1 and user_id=$2 and response_status='promoted_pending' for update`,
      [sessionId, userId]
    );
    const participant = participantRes.rows[0];
    if (!participant) throw new Error('No pending promotion to accept');
    await client.query(
      `update session_participants set response_status='confirmed', confirmed_at=now(), responded_at=now(), promotion_expires_at=null, updated_at=now() where id=$1`,
      [participant.id]
    );
    await client.query(
      `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, created_at)
       values ($1,$2,$3,$4,'promotion_accepted',now())`,
      [crypto.randomUUID(), participant.id, sessionId, userId]
    );
    await client.query(
      `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
       values ($1,$2,$3,$4,'confirmed',$5,now())`,
      [crypto.randomUUID(), participant.id, sessionId, userId, JSON.stringify({ source: 'promotion_acceptance' })]
    );
    const sessionTitleRes = await client.query(`select title from sessions where id=$1`, [sessionId]);
    const sessionTitle = String(sessionTitleRes.rows[0]?.title ?? 'your session');
    await enqueueNotificationJob(pool, {
      userId,
      type: 'slot_confirmed',
      title: 'You are confirmed',
      body: `You've been confirmed for "${sessionTitle}".`,
      actionUrl: `/app/sessions/${sessionId}`,
    });
  });
  return c.json({ ok: true, redirectTo: `/app/sessions/${sessionId}?notice=Seat%20accepted.%20You%20are%20confirmed.` });
});

app.get('/api/sessions/:sessionId/payment', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  const sessionRes = await pool.query(
    `select payment_amount_cents, payment_recipient_name, payment_recipient_zelle from sessions where id=$1`,
    [sessionId]
  );
  const session = sessionRes.rows[0];
  if (!session) return jsonError('Session not found', 404);
  const participantRes = await pool.query(
    `select payment_status from session_participants where session_id=$1 and user_id=$2`,
    [sessionId, userId]
  );
  return c.json({
    payment_amount_cents: session.payment_amount_cents ?? 0,
    payment_recipient_name: session.payment_recipient_name ?? '',
    payment_recipient_zelle: session.payment_recipient_zelle ?? '',
    my_payment_status: participantRes.rows[0]?.payment_status ?? 'pending',
  });
});

app.patch('/api/sessions/:sessionId/payment', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  const body = await c.req.json().catch(() => null) as { action?: unknown; userId?: unknown } | null;
  if (!body?.action) return jsonError('Missing action', 400);
  if (body.action === 'mark_sent') {
    const participant = await pool.query(
      `select id, response_status from session_participants where session_id=$1 and user_id=$2`,
      [sessionId, userId]
    );
    const row = participant.rows[0];
    if (!row) return jsonError('Participant not found', 404);
    if (row.response_status !== 'confirmed') return jsonError('Only confirmed participants can mark payment as sent', 403);
    await pool.query(`update session_participants set payment_status='sent', updated_at=now() where id=$1`, [row.id]);
    const session = await pool.query(`select created_by_user_id, title from sessions where id=$1`, [sessionId]);
    const organizerId = session.rows[0]?.created_by_user_id as string | undefined;
    const title = String(session.rows[0]?.title ?? 'your session');
    if (organizerId) {
      await enqueueNotificationJob(pool, {
        userId: organizerId,
        type: 'payment_request',
        title: 'Payment marked as sent',
        body: `A player marked payment as sent for "${title}".`,
        actionUrl: `/app/sessions/${sessionId}/admin`,
      });
    }
    return c.json({ ok: true });
  }
  if (body.action === 'confirm') {
    const targetUserId = typeof body.userId === 'string' ? body.userId : '';
    if (!targetUserId) return jsonError('Missing userId for confirm action', 400);
    const session = await pool.query(`select created_by_user_id from sessions where id=$1`, [sessionId]);
    const row = session.rows[0];
    if (!row) return jsonError('Session not found', 404);
    if (row.created_by_user_id !== userId) return jsonError('Forbidden: only the session organizer can confirm payments', 403);
    const participant = await pool.query(`select id from session_participants where session_id=$1 and user_id=$2`, [sessionId, targetUserId]);
    if (!participant.rows[0]) return jsonError('Participant not found', 404);
    await pool.query(`update session_participants set payment_status='confirmed', updated_at=now() where id=$1`, [participant.rows[0].id]);
    await enqueueNotificationJob(pool, {
      userId: targetUserId,
      type: 'payment_confirmed',
      title: 'Payment confirmed',
      body: 'Your payment has been confirmed.',
      actionUrl: `/app/sessions/${sessionId}`,
    });
    return c.json({ ok: true });
  }
  return jsonError(`Unknown action: ${String(body.action)}`, 400);
});

app.get('/api/sessions/:sessionId/admin', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  const session = await pool.query(
    `select id, title, max_players, payment_amount_cents, payment_recipient_name, payment_recipient_zelle, created_by_user_id
       from sessions where id=$1`,
    [sessionId]
  );
  const s = session.rows[0];
  if (!s) return jsonError('Session not found', 404);
  if (s.created_by_user_id !== userId) return jsonError('Forbidden', 403);
  const participantRows = await pool.query(
    `select sp.id, sp.user_id, u.full_name, u.venue_account_name, sp.response_status, sp.payment_status
       from session_participants sp
       join users u on u.id = sp.user_id
      where sp.session_id=$1`,
    [sessionId]
  );
  const guestRows = await pool.query(
    `select id, host_user_id, guest_name, guest_venue_account_name, payment_status from session_guests where session_id=$1`,
    [sessionId]
  );
  const confirmed = participantRows.rows.filter((p) => p.response_status === 'confirmed' || p.response_status === 'promoted_pending');
  const waitlisted = participantRows.rows.filter((p) => p.response_status === 'waitlisted');
  const paymentActive = [...confirmed, ...guestRows.rows];
  return c.json({
    session_id: s.id,
    title: s.title,
    max_players: Number(s.max_players),
    total_confirmed: confirmed.length + guestRows.rows.length,
    total_waitlisted: waitlisted.length,
    payment_breakdown: {
      pending: paymentActive.filter((p) => p.payment_status === 'pending').length,
      sent: paymentActive.filter((p) => p.payment_status === 'sent').length,
      confirmed: paymentActive.filter((p) => p.payment_status === 'confirmed').length,
    },
    payment: {
      amount_cents: s.payment_amount_cents,
      recipient_name: s.payment_recipient_name,
      recipient_zelle: s.payment_recipient_zelle,
    },
    participants: participantRows.rows.map((p) => ({
      id: p.id,
      user_id: p.user_id,
      name: p.full_name,
      venue_account_name: p.venue_account_name,
      status: p.response_status,
      payment_status: p.payment_status,
      is_guest: false,
    })),
    guests: guestRows.rows.map((g) => ({
      id: g.id,
      host_user_id: g.host_user_id,
      name: g.guest_name,
      venue_account_name: g.guest_venue_account_name,
      payment_status: g.payment_status,
      is_guest: true,
    })),
  });
});

app.get('/api/sessions/:sessionId/guests', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  const guests = await pool.query(`select * from session_guests where session_id=$1 and host_user_id=$2`, [sessionId, userId]);
  return c.json({ guests: guests.rows });
});

app.post('/api/sessions/:sessionId/guests', async (c) => {
  const userId = await requireUserId(c);
  if (userId instanceof Response) return userId;
  const sessionId = c.req.param('sessionId');
  const body = await c.req.json().catch(() => null) as { guest_name?: string; guest_venue_account_name?: string } | null;
  const guestName = body?.guest_name?.trim();
  const guestVenueAccountName = body?.guest_venue_account_name?.trim();
  if (!guestName) return jsonError('guest_name is required', 400);
  if (!guestVenueAccountName) return jsonError('guest_venue_account_name is required', 400);
  const sessionRes = await pool.query(`select max_players, payment_amount_cents, payment_recipient_name, payment_recipient_zelle from sessions where id=$1`, [sessionId]);
  const session = sessionRes.rows[0];
  if (!session) return jsonError('Session not found', 404);

  await runInTx(async (client) => {
    const host = await client.query(
      `select id, response_status from session_participants where session_id=$1 and user_id=$2 for update`,
      [sessionId, userId]
    );
    const hostRow = host.rows[0];
    if (!hostRow || hostRow.response_status !== 'confirmed') throw new Error('Host must be a confirmed participant to add a guest');
    const waitlisted = await client.query(`select count(*)::int as count from session_participants where session_id=$1 and response_status='waitlisted'`, [sessionId]);
    if (Number(waitlisted.rows[0]?.count ?? 0) > 0) throw new Error('Cannot add a guest while players are on the waitlist');
    const active = await client.query(
      `select count(*)::int as count from session_participants where session_id=$1 and response_status in ('confirmed','promoted_pending')`,
      [sessionId]
    );
    const guestsCount = await client.query(`select count(*)::int as count from session_guests where session_id=$1`, [sessionId]);
    const total = Number(active.rows[0]?.count ?? 0) + Number(guestsCount.rows[0]?.count ?? 0);
    if (total >= Number(session.max_players)) throw new Error('Session is at capacity');
    await client.query(
      `insert into session_guests (id, session_id, host_user_id, guest_name, guest_venue_account_name, payment_status, created_at, updated_at)
       values ($1,$2,$3,$4,$5,'pending',now(),now())`,
      [crypto.randomUUID(), sessionId, userId, guestName, guestVenueAccountName]
    );
  });

  return c.json({
    payment: {
      amountCents: session.payment_amount_cents,
      recipientName: session.payment_recipient_name,
      recipientZelle: session.payment_recipient_zelle,
    },
  });
});

app.notFound((c) => jsonError(`Not found: ${new URL(c.req.url).pathname}`, 404));

app.post('/api/internal/maintenance/expire-offers', async () => {
  const result = await expireStaleOffers();
  return Response.json({ ok: true, ...result });
});

app.onError((error) => {
  const message = error instanceof Error ? error.message : error;
  return jsonError(message, 500);
});

export default app;
