import 'dotenv/config';

import { Pool, type PoolClient } from 'pg';

const pool = new Pool({ connectionString: process.env.DATABASE_URL });

function hoursFromNow(hours: number) {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

async function insertUser(client: PoolClient, id: string, fullName: string, skill = 'intermediate') {
  await client.query(
    `insert into users (id, full_name, email, skill_level, status, created_at, updated_at)
     values ($1,$2,$3,$4,'active',now(),now())
     on conflict (id) do update set full_name = excluded.full_name, email = excluded.email, skill_level = excluded.skill_level, updated_at = now()`,
    [id, fullName, `${id}@example.com`, skill]
  );
}

async function addParticipant(
  client: PoolClient,
  {
    sessionId,
    userId,
    status,
    waitlistPosition = null,
    paymentStatus = 'pending',
    source = 'self_service',
    confirmedAt = null,
    waitlistedAt = null,
    offerToken = null,
    offerExpiresAt = null,
  }: {
    sessionId: string;
    userId: string;
    status: string;
    waitlistPosition?: number | null;
    paymentStatus?: 'pending' | 'sent' | 'confirmed';
    source?: 'self_service' | 'organizer' | 'system';
    confirmedAt?: Date | null;
    waitlistedAt?: Date | null;
    offerToken?: string | null;
    offerExpiresAt?: number | null;
  }
) {
  const participantId = crypto.randomUUID();
  await client.query(
    `insert into session_participants (
      id, session_id, user_id, response_status, waitlist_position, waitlisted_at,
      responded_at, confirmed_at, source, payment_status, offer_token, offer_expires_at,
      created_at, updated_at
    ) values (
      $1,$2,$3,$4,$5,$6,now(),$7,$8,$9,$10,$11,now(),now()
    )`,
    [participantId, sessionId, userId, status, waitlistPosition, waitlistedAt, confirmedAt, source, paymentStatus, offerToken, offerExpiresAt]
  );
  return participantId;
}

async function addParticipantEvent(
  client: PoolClient,
  participantId: string,
  sessionId: string,
  actorUserId: string | null,
  eventType: string,
  metadata: Record<string, unknown> | null = null
) {
  await client.query(
    `insert into session_participant_events (id, session_participant_id, session_id, actor_user_id, event_type, metadata_json, created_at)
     values ($1,$2,$3,$4,$5,$6,now())`,
    [crypto.randomUUID(), participantId, sessionId, actorUserId, eventType, metadata ? JSON.stringify(metadata) : null]
  );
}

async function run() {
  const client = await pool.connect();
  try {
    await client.query('begin');

    await client.query(`
      truncate table
        session_participant_events,
        session_guests,
        session_participants,
        notifications,
        user_credentials,
        sessions,
        venues,
        users
      restart identity cascade
    `);

    const users = [
      ['user-eswara', 'Eswara Vegi'],
      ['user-shyam', 'Shyam'],
      ['user-rohit', 'Rohit'],
      ['user-tejas', 'Tejas'],
      ['user-neha', 'Neha'],
      ['user-sanjay', 'Sanjay'],
      ['user-arushi', 'Arushi'],
      ['user-divya', 'Divya'],
      ['user-vikram', 'Vikram'],
      ['user-leela', 'Leela'],
      ['user-arjun', 'Arjun'],
      ['user-tanvi', 'Tanvi'],
      ['user-abhishek', 'Abhishek'],
      ['user-nisha', 'Nisha'],
      ['user-kartik', 'Kartik'],
      ['user-suman', 'Suman'],
      ['user-preethi', 'Preethi'],
      ['user-mahesh', 'Mahesh'],
      ['user-kp', 'KP'],
      ['user-amritha', 'Amritha'],
      ['user-sahil', 'Sahil'],
      ['user-raviteja', 'Raviteja'],
      ['user-ragavi', 'Ragavi'],
      ['user-cindy', 'Cindy'],
    ] as const;

    for (const [id, fullName] of users) {
      await insertUser(client, id, fullName);
    }

    await client.query(
      `insert into user_credentials (user_id, password_plain, created_at, updated_at)
       values ($1,$2,now(),now()), ($3,$4,now(),now())`,
      ['user-eswara', 'password123', 'user-shyam', 'password123']
    );

    await client.query(
      `insert into venues (id, name, address) values
       ('venue-synergy', 'Synergy Badminton', 'San Jose, CA'),
       ('venue-nba', 'North Bay Arena', 'Sunnyvale, CA')`
    );

    const fridayStart = hoursFromNow(48);
    const mondayStart = hoursFromNow(96);
    const churnStart = hoursFromNow(72);

    await client.query(
      `insert into sessions (
        id, group_id, venue_id, title, session_date, start_at, end_at, timezone,
        session_type, max_players, courts_booked, cost_per_player, waitlist_mode,
        auto_promote_enabled, promotion_window_minutes, notes, session_status,
        created_by_user_id, payment_amount_cents, payment_recipient_name, payment_recipient_zelle,
        created_at, updated_at
      ) values
      ('session-bgf-friday','group-bgf','venue-synergy','BGF Friday',$1,$1,$2,'America/Los_Angeles','doubles',20,5,20,'offer_then_confirm',true,30,'Offer mode with pending promotions','upcoming','user-eswara',2000,'Rohit','408-834-5033',now(),now()),
      ('session-bgf-monday','group-bgf','venue-synergy','BGF Monday',$3,$3,$4,'America/Los_Angeles','doubles',12,3,20,'auto_confirm',true,null,'Auto-promote flow','upcoming','user-shyam',2000,'Tejas','408-555-0142',now(),now()),
      ('session-bgf-churn','group-bgf','venue-nba','BGF Churn Drill',$5,$5,$6,'America/Los_Angeles','doubles',8,2,18,'offer_then_confirm',true,30,'Cancellation + rejoin + history scenario','upcoming','user-eswara',1800,'Eswara','408-111-2222',now(),now())`,
      [fridayStart, new Date(fridayStart.getTime() + 2 * 60 * 60 * 1000), mondayStart, new Date(mondayStart.getTime() + 2 * 60 * 60 * 1000), churnStart, new Date(churnStart.getTime() + 2 * 60 * 60 * 1000)]
    );

    // Monday: full + waitlist (auto_confirm scenario)
    const mondayConfirmed = ['user-shyam', 'user-eswara', 'user-rohit', 'user-tejas', 'user-kp', 'user-amritha', 'user-sahil', 'user-raviteja', 'user-ragavi', 'user-cindy', 'user-neha', 'user-sanjay'];
    for (const id of mondayConfirmed) {
      const participantId = await addParticipant(client, {
        sessionId: 'session-bgf-monday',
        userId: id,
        status: 'confirmed',
        confirmedAt: hoursFromNow(-6),
        paymentStatus: id === 'user-shyam' || id === 'user-eswara' ? 'confirmed' : 'pending',
      });
      await addParticipantEvent(client, participantId, 'session-bgf-monday', id, 'confirmed', { source: 'seed' });
    }
    let waitPos = 1;
    for (const id of ['user-tanvi', 'user-abhishek', 'user-kartik', 'user-suman', 'user-preethi']) {
      const participantId = await addParticipant(client, {
        sessionId: 'session-bgf-monday',
        userId: id,
        status: 'waitlisted',
        waitlistPosition: waitPos++,
        waitlistedAt: hoursFromNow(-3),
      });
      await addParticipantEvent(client, participantId, 'session-bgf-monday', id, 'joined_waitlist');
    }

    // Friday: offer_then_confirm with promoted_pending + waitlist
    for (const id of ['user-eswara', 'user-shyam', 'user-rohit', 'user-tejas', 'user-kp', 'user-amritha', 'user-sahil', 'user-raviteja', 'user-ragavi', 'user-cindy']) {
      const participantId = await addParticipant(client, {
        sessionId: 'session-bgf-friday',
        userId: id,
        status: 'confirmed',
        confirmedAt: hoursFromNow(-5),
        paymentStatus: 'sent',
      });
      await addParticipantEvent(client, participantId, 'session-bgf-friday', id, 'confirmed');
    }

    const offerExpiry = Math.floor(Date.now() / 1000) + 20 * 60;
    const nehaPending = await addParticipant(client, {
      sessionId: 'session-bgf-friday',
      userId: 'user-neha',
      status: 'promoted_pending',
      source: 'system',
      waitlistedAt: hoursFromNow(-6),
      offerToken: 'offer-neha',
      offerExpiresAt: offerExpiry,
    });
    await addParticipantEvent(client, nehaPending, 'session-bgf-friday', 'user-eswara', 'promoted', { mode: 'offer_then_confirm' });

    const sanjayPending = await addParticipant(client, {
      sessionId: 'session-bgf-friday',
      userId: 'user-sanjay',
      status: 'promoted_pending',
      source: 'system',
      waitlistedAt: hoursFromNow(-5),
      offerToken: 'offer-sanjay',
      offerExpiresAt: offerExpiry + 120,
    });
    await addParticipantEvent(client, sanjayPending, 'session-bgf-friday', 'user-eswara', 'promoted', { mode: 'offer_then_confirm' });

    waitPos = 1;
    for (const id of ['user-arushi', 'user-divya', 'user-vikram', 'user-leela', 'user-arjun', 'user-tanvi', 'user-abhishek', 'user-nisha', 'user-kartik']) {
      const participantId = await addParticipant(client, {
        sessionId: 'session-bgf-friday',
        userId: id,
        status: 'waitlisted',
        waitlistPosition: waitPos++,
        waitlistedAt: hoursFromNow(-2),
      });
      await addParticipantEvent(client, participantId, 'session-bgf-friday', id, 'joined_waitlist');
    }

    // Churn session: history-rich scenario
    const churnA = await addParticipant(client, {
      sessionId: 'session-bgf-churn',
      userId: 'user-mahesh',
      status: 'cancelled',
      confirmedAt: hoursFromNow(-20),
      paymentStatus: 'sent',
    });
    await addParticipantEvent(client, churnA, 'session-bgf-churn', 'user-mahesh', 'confirmed');
    await addParticipantEvent(client, churnA, 'session-bgf-churn', 'user-mahesh', 'cancelled', { cancellationType: 'early' });
    await addParticipantEvent(client, churnA, 'session-bgf-churn', 'user-mahesh', 'rejoined', { status: 'waitlisted' });

    const churnB = await addParticipant(client, {
      sessionId: 'session-bgf-churn',
      userId: 'user-suman',
      status: 'no_show',
      confirmedAt: hoursFromNow(-12),
      paymentStatus: 'pending',
    });
    await addParticipantEvent(client, churnB, 'session-bgf-churn', 'user-eswara', 'confirmed');
    await addParticipantEvent(client, churnB, 'session-bgf-churn', 'user-eswara', 'marked_no_show');

    const churnC = await addParticipant(client, {
      sessionId: 'session-bgf-churn',
      userId: 'user-preethi',
      status: 'waitlisted',
      waitlistPosition: 1,
      waitlistedAt: hoursFromNow(-8),
    });
    await addParticipantEvent(client, churnC, 'session-bgf-churn', 'user-preethi', 'joined_waitlist');
    await addParticipantEvent(client, churnC, 'session-bgf-churn', 'user-eswara', 'promoted', { mode: 'offer_then_confirm' });
    await addParticipantEvent(client, churnC, 'session-bgf-churn', 'user-eswara', 'promotion_expired');

    // Guests scenario
    await client.query(
      `insert into session_guests (id, session_id, host_user_id, guest_name, guest_venue_account_name, payment_status, created_at, updated_at)
       values
       ($1,'session-bgf-friday','user-eswara','Guest One','guest.one','pending',now(),now()),
       ($2,'session-bgf-friday','user-eswara','Guest Two','guest.two','sent',now(),now())`,
      [crypto.randomUUID(), crypto.randomUUID()]
    );

    // Notifications coverage
    await client.query(
      `insert into notifications (id, user_id, type, title, body, action_url, expires_at, read_at, created_at)
       values
       ($1,'user-neha','slot_offer','Spot available!','You have 30 minutes to accept.','/app/sessions/session-bgf-friday',now() + interval '20 minutes',null,now()),
       ($2,'user-eswara','payment_confirmed','Payment confirmed','Your payment has been confirmed.','/app/sessions/session-bgf-monday',null,now(),now()),
       ($3,'user-preethi','offer_expired','Offer expired','Your promotion offer expired.','/app/sessions/session-bgf-churn',null,null,now())`,
      [crypto.randomUUID(), crypto.randomUUID(), crypto.randomUUID()]
    );

    await client.query('commit');
    console.log('Seed complete: users, sessions, participants, events, guests, notifications.');
  } catch (error) {
    await client.query('rollback');
    console.error('Seed failed:', error);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

void run();
