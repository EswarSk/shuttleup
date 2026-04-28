create extension if not exists pgcrypto;

create table if not exists users (
  id text primary key,
  full_name text not null,
  email text unique,
  avatar_url text,
  skill_level text not null default 'intermediate',
  status text not null default 'active',
  venue_account_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists user_credentials (
  user_id text primary key references users(id) on delete cascade,
  password_plain text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists sessions (
  id text primary key,
  group_id text not null,
  venue_id text,
  title text not null,
  session_date timestamptz not null,
  start_at timestamptz not null,
  end_at timestamptz not null,
  timezone text not null default 'America/Los_Angeles',
  session_type text not null default 'doubles',
  max_players int not null default 8 check (max_players > 0),
  courts_booked int not null default 2 check (courts_booked > 0),
  cost_per_player numeric(10,2) not null default 0,
  waitlist_mode text not null default 'auto_confirm',
  auto_promote_enabled boolean not null default true,
  promotion_window_minutes int,
  notes text,
  session_status text not null default 'upcoming',
  created_by_user_id text references users(id) on delete set null,
  payment_amount_cents int,
  payment_recipient_name text,
  payment_recipient_zelle text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists venues (
  id text primary key,
  name text not null,
  address text not null
);

create table if not exists session_participants (
  id text primary key,
  session_id text not null references sessions(id) on delete cascade,
  user_id text not null references users(id) on delete cascade,
  response_status text not null,
  waitlist_position int,
  waitlisted_at timestamptz,
  promotion_rank int,
  promotion_expires_at timestamptz,
  responded_at timestamptz,
  confirmed_at timestamptz,
  cancelled_at timestamptz,
  cancellation_type text,
  late_cancel_flag boolean not null default false,
  source text not null default 'self_service',
  payment_status text not null default 'pending',
  offer_token text,
  offer_expires_at bigint,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (session_id, user_id)
);

create index if not exists idx_session_participants_session_status on session_participants(session_id, response_status);

create table if not exists session_participant_events (
  id text primary key,
  session_participant_id text not null references session_participants(id) on delete cascade,
  session_id text not null references sessions(id) on delete cascade,
  actor_user_id text references users(id) on delete set null,
  event_type text not null,
  metadata_json text,
  created_at timestamptz not null default now()
);

create table if not exists session_guests (
  id text primary key,
  session_id text not null references sessions(id) on delete cascade,
  host_user_id text not null references users(id) on delete cascade,
  guest_name text not null,
  guest_venue_account_name text not null,
  payment_status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists notifications (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  action_url text,
  expires_at timestamptz,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create table if not exists notification_jobs (
  id text primary key,
  user_id text not null references users(id) on delete cascade,
  type text not null,
  title text not null,
  body text not null,
  action_url text,
  expires_at timestamptz,
  payload_json text,
  status text not null default 'pending',
  attempts int not null default 0,
  available_at timestamptz not null default now(),
  processed_at timestamptz,
  error_message text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists idx_notification_jobs_status_available on notification_jobs(status, available_at);
