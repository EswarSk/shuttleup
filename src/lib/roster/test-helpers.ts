import { randomUUID } from 'node:crypto';

import Database from 'better-sqlite3';
import { drizzle } from 'drizzle-orm/better-sqlite3';

import * as schema from '@/db/schema';

export function createTestDb() {
  const sqlite = new Database(':memory:');

  sqlite.exec(`
    CREATE TABLE users (
      id text primary key,
      full_name text not null,
      email text,
      avatar_url text,
      skill_level text not null,
      status text not null default 'active',
      venue_account_name text,
      created_at integer not null default (unixepoch() * 1000),
      updated_at integer not null default (unixepoch() * 1000)
    );

    CREATE TABLE groups (
      id text primary key,
      name text not null,
      slug text not null unique,
      invite_code text not null unique,
      description text,
      home_region text,
      created_by_user_id text not null references users(id),
      status text not null default 'active',
      created_at integer not null default (unixepoch() * 1000),
      updated_at integer not null default (unixepoch() * 1000)
    );

    CREATE TABLE sessions (
      id text primary key,
      group_id text not null references groups(id) on delete cascade,
      template_id text,
      venue_id text,
      title text not null,
      session_date integer not null,
      start_at integer not null,
      end_at integer not null,
      timezone text not null,
      session_type text not null default 'doubles',
      max_players integer not null default 8,
      courts_booked integer not null default 2,
      cost_per_player real not null default 0,
      waitlist_mode text not null default 'auto_confirm',
      auto_promote_enabled integer not null default 1,
      promotion_window_minutes integer,
      notes text,
      session_status text not null default 'upcoming',
      created_by_user_id text,
      cancelled_at integer,
      cancellation_reason text,
      payment_amount_cents integer,
      payment_recipient_name text,
      payment_recipient_zelle text,
      created_at integer not null default (unixepoch() * 1000),
      updated_at integer not null default (unixepoch() * 1000)
    );

    CREATE TABLE session_participants (
      id text primary key,
      session_id text not null references sessions(id) on delete cascade,
      user_id text not null references users(id) on delete cascade,
      response_status text not null,
      waitlist_position integer,
      waitlisted_at integer,
      promotion_rank integer,
      promotion_expires_at integer,
      responded_at integer,
      confirmed_at integer,
      cancelled_at integer,
      cancellation_type text,
      late_cancel_flag integer not null default 0,
      source text not null default 'self_service',
      notes text,
      payment_status text not null default 'pending',
      offer_token text,
      offer_expires_at integer,
      created_at integer not null default (unixepoch() * 1000),
      updated_at integer not null default (unixepoch() * 1000),
      unique(session_id, user_id)
    );

    CREATE TABLE session_participant_events (
      id text primary key,
      session_participant_id text not null references session_participants(id) on delete cascade,
      session_id text not null references sessions(id) on delete cascade,
      actor_user_id text references users(id),
      event_type text not null,
      metadata_json text,
      created_at integer not null default (unixepoch() * 1000)
    );

    CREATE TABLE session_guests (
      id text primary key,
      session_id text not null references sessions(id) on delete cascade,
      host_user_id text not null references users(id) on delete cascade,
      guest_name text not null,
      guest_venue_account_name text not null,
      payment_status text not null default 'pending',
      created_at integer not null default (unixepoch() * 1000),
      updated_at integer not null default (unixepoch() * 1000)
    );
  `);

  return drizzle(sqlite, { schema });
}

export function buildUser(partial: Partial<typeof schema.users.$inferInsert> = {}): typeof schema.users.$inferInsert {
  return {
    id: partial.id ?? randomUUID(),
    fullName: partial.fullName ?? 'Test User',
    email: partial.email ?? null,
    avatarUrl: partial.avatarUrl ?? null,
    skillLevel: partial.skillLevel ?? 'intermediate',
    status: partial.status ?? 'active',
  };
}

export function buildGroup(partial: Partial<typeof schema.groups.$inferInsert> = {}): typeof schema.groups.$inferInsert {
  return {
    id: partial.id ?? randomUUID(),
    name: partial.name ?? 'Shuttle Group',
    slug: partial.slug ?? `group-${randomUUID()}`,
    inviteCode: partial.inviteCode ?? randomUUID().slice(0, 8),
    description: partial.description ?? null,
    homeRegion: partial.homeRegion ?? null,
    createdByUserId: partial.createdByUserId ?? randomUUID(),
    status: partial.status ?? 'active',
  };
}

export function buildSession(partial: Partial<typeof schema.sessions.$inferInsert> = {}): typeof schema.sessions.$inferInsert {
  const start = partial.startAt ?? new Date(Date.now() + 3600000);
  const end = partial.endAt ?? new Date(start.getTime() + 7200000);

  return {
    id: partial.id ?? randomUUID(),
    groupId: partial.groupId ?? randomUUID(),
    templateId: partial.templateId ?? null,
    venueId: partial.venueId ?? null,
    title: partial.title ?? 'Tuesday Doubles',
    sessionDate: partial.sessionDate ?? start,
    startAt: start,
    endAt: end,
    timezone: partial.timezone ?? 'America/New_York',
    sessionType: partial.sessionType ?? 'doubles',
    maxPlayers: partial.maxPlayers ?? 8,
    courtsBooked: partial.courtsBooked ?? 2,
    costPerPlayer: partial.costPerPlayer ?? 0,
    waitlistMode: partial.waitlistMode ?? 'auto_confirm',
    autoPromoteEnabled: partial.autoPromoteEnabled ?? true,
    promotionWindowMinutes: partial.promotionWindowMinutes ?? null,
    notes: partial.notes ?? null,
    sessionStatus: partial.sessionStatus ?? 'upcoming',
    createdByUserId: partial.createdByUserId ?? null,
    cancelledAt: partial.cancelledAt ?? null,
    cancellationReason: partial.cancellationReason ?? null,
  };
}
