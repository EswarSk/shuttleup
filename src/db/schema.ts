import { sql } from 'drizzle-orm';
import { check, index, integer, real, sqliteTable, text, uniqueIndex } from 'drizzle-orm/sqlite-core';

const timestamps = {
  createdAt: integer('created_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
  updatedAt: integer('updated_at', { mode: 'timestamp_ms' })
    .notNull()
    .default(sql`(unixepoch() * 1000)`),
};

export const users = sqliteTable('users', {
  id: text('id').primaryKey(),
  fullName: text('full_name').notNull(),
  email: text('email'),
  avatarUrl: text('avatar_url'),
  skillLevel: text('skill_level', {
    enum: ['beginner', 'intermediate', 'advanced', 'competitive'],
  }).notNull(),
  status: text('status', {
    enum: ['active', 'inactive'],
  })
    .notNull()
    .default('active'),
  venueAccountName: text('venue_account_name'),
  ...timestamps,
});

export const groups = sqliteTable(
  'groups',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    slug: text('slug').notNull(),
    inviteCode: text('invite_code').notNull(),
    description: text('description'),
    homeRegion: text('home_region'),
    createdByUserId: text('created_by_user_id')
      .notNull()
      .references(() => users.id),
    status: text('status', {
      enum: ['active', 'archived'],
    })
      .notNull()
      .default('active'),
    ...timestamps,
  },
  (table) => [uniqueIndex('groups_slug_unique').on(table.slug), uniqueIndex('groups_invite_code_unique').on(table.inviteCode)]
);

export const groupMemberships = sqliteTable(
  'group_memberships',
  {
    id: text('id').primaryKey(),
    groupId: text('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    role: text('role', { enum: ['admin', 'member'] }).notNull().default('member'),
    membershipStatus: text('membership_status', {
      enum: ['invited', 'active', 'left', 'removed'],
    })
      .notNull()
      .default('active'),
    joinedAt: integer('joined_at', { mode: 'timestamp_ms' }),
    leftAt: integer('left_at', { mode: 'timestamp_ms' }),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('group_memberships_group_user_unique').on(table.groupId, table.userId),
    index('group_memberships_group_idx').on(table.groupId),
    index('group_memberships_user_idx').on(table.userId),
  ]
);

export const venues = sqliteTable('venues', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  address: text('address').notNull(),
  lat: real('lat'),
  lng: real('lng'),
  courtCount: integer('court_count').notNull().default(1),
  venueType: text('venue_type'),
  notes: text('notes'),
  createdByUserId: text('created_by_user_id').references(() => users.id, { onDelete: 'set null' }),
  ...timestamps,
});

export const groupVenues = sqliteTable(
  'group_venues',
  {
    id: text('id').primaryKey(),
    groupId: text('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    venueId: text('venue_id')
      .notNull()
      .references(() => venues.id, { onDelete: 'cascade' }),
    isDefault: integer('is_default', { mode: 'boolean' }).notNull().default(false),
    nickname: text('nickname'),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('group_venues_group_venue_unique').on(table.groupId, table.venueId),
    index('group_venues_group_idx').on(table.groupId),
  ]
);

export const recurringSessionTemplates = sqliteTable('recurring_session_templates', {
  id: text('id').primaryKey(),
  groupId: text('group_id')
    .notNull()
    .references(() => groups.id, { onDelete: 'cascade' }),
  venueId: text('venue_id').references(() => venues.id, { onDelete: 'set null' }),
  title: text('title').notNull(),
  weekday: integer('weekday').notNull(),
  startTime: text('start_time').notNull(),
  endTime: text('end_time').notNull(),
  timezone: text('timezone').notNull(),
  sessionType: text('session_type', { enum: ['doubles', 'singles', 'mixed'] })
    .notNull()
    .default('doubles'),
  defaultMaxPlayers: integer('default_max_players').notNull().default(8),
  defaultCourtsBooked: integer('default_courts_booked').notNull().default(2),
  defaultCostPerPlayer: real('default_cost_per_player').notNull().default(0),
  recurrenceRule: text('recurrence_rule'),
  activeFrom: integer('active_from', { mode: 'timestamp_ms' }),
  activeUntil: integer('active_until', { mode: 'timestamp_ms' }),
  createdByUserId: text('created_by_user_id')
    .notNull()
    .references(() => users.id, { onDelete: 'restrict' }),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  ...timestamps,
});

export const sessions = sqliteTable(
  'sessions',
  {
    id: text('id').primaryKey(),
    groupId: text('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    templateId: text('template_id').references(() => recurringSessionTemplates.id, { onDelete: 'set null' }),
    venueId: text('venue_id').references(() => venues.id, { onDelete: 'set null' }),
    title: text('title').notNull(),
    sessionDate: integer('session_date', { mode: 'timestamp_ms' }).notNull(),
    startAt: integer('start_at', { mode: 'timestamp_ms' }).notNull(),
    endAt: integer('end_at', { mode: 'timestamp_ms' }).notNull(),
    timezone: text('timezone').notNull(),
    sessionType: text('session_type', { enum: ['doubles', 'singles', 'mixed'] })
      .notNull()
      .default('doubles'),
    maxPlayers: integer('max_players').notNull().default(8),
    courtsBooked: integer('courts_booked').notNull().default(2),
    costPerPlayer: real('cost_per_player').notNull().default(0),
    waitlistMode: text('waitlist_mode', { enum: ['auto_confirm', 'offer_then_confirm'] })
      .notNull()
      .default('auto_confirm'),
    autoPromoteEnabled: integer('auto_promote_enabled', { mode: 'boolean' }).notNull().default(true),
    promotionWindowMinutes: integer('promotion_window_minutes'),
    notes: text('notes'),
    sessionStatus: text('session_status', {
      enum: ['draft', 'upcoming', 'active', 'completed', 'cancelled'],
    })
      .notNull()
      .default('upcoming'),
    createdByUserId: text('created_by_user_id').references(() => users.id, { onDelete: 'set null' }),
    cancelledAt: integer('cancelled_at', { mode: 'timestamp_ms' }),
    cancellationReason: text('cancellation_reason'),
    paymentAmountCents: integer('payment_amount_cents'),
    paymentRecipientName: text('payment_recipient_name'),
    paymentRecipientZelle: text('payment_recipient_zelle'),
    ...timestamps,
  },
  (table) => [
    index('sessions_group_idx').on(table.groupId),
    index('sessions_date_idx').on(table.sessionDate),
    check('sessions_max_players_positive', sql`${table.maxPlayers} > 0`),
    check('sessions_courts_booked_positive', sql`${table.courtsBooked} > 0`),
  ]
);

export const sessionParticipants = sqliteTable(
  'session_participants',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    responseStatus: text('response_status', {
      enum: ['invited', 'confirmed', 'waitlisted', 'declined', 'cancelled', 'no_show', 'promoted_pending'],
    }).notNull(),
    waitlistPosition: integer('waitlist_position'),
    waitlistedAt: integer('waitlisted_at', { mode: 'timestamp_ms' }),
    promotionRank: integer('promotion_rank'),
    promotionExpiresAt: integer('promotion_expires_at', { mode: 'timestamp_ms' }),
    respondedAt: integer('responded_at', { mode: 'timestamp_ms' }),
    confirmedAt: integer('confirmed_at', { mode: 'timestamp_ms' }),
    cancelledAt: integer('cancelled_at', { mode: 'timestamp_ms' }),
    cancellationType: text('cancellation_type', { enum: ['early', 'late'] }),
    lateCancelFlag: integer('late_cancel_flag', { mode: 'boolean' }).notNull().default(false),
    source: text('source', { enum: ['self_service', 'organizer', 'system'] })
      .notNull()
      .default('self_service'),
    notes: text('notes'),
    paymentStatus: text('payment_status', { enum: ['pending', 'sent', 'confirmed'] })
      .notNull()
      .default('pending'),
    offerToken: text('offer_token'),
    offerExpiresAt: integer('offer_expires_at'),
    ...timestamps,
  },
  (table) => [
    uniqueIndex('session_participants_session_user_unique').on(table.sessionId, table.userId),
    index('session_participants_session_idx').on(table.sessionId),
    index('session_participants_status_idx').on(table.sessionId, table.responseStatus),
  ]
);

export const sessionParticipantEvents = sqliteTable(
  'session_participant_events',
  {
    id: text('id').primaryKey(),
    sessionParticipantId: text('session_participant_id')
      .notNull()
      .references(() => sessionParticipants.id, { onDelete: 'cascade' }),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    actorUserId: text('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    eventType: text('event_type', {
      enum: [
        'joined_waitlist',
        'promoted',
        'promotion_accepted',
        'promotion_expired',
        'confirmed',
        'declined',
        'cancelled',
        'rejoined',
        'marked_no_show',
        'organizer_override',
      ],
    }).notNull(),
    metadataJson: text('metadata_json'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [
    index('participant_events_participant_idx').on(table.sessionParticipantId),
    index('participant_events_session_idx').on(table.sessionId),
  ]
);

export const notifications = sqliteTable(
  'notifications',
  {
    id: text('id').primaryKey(),
    userId: text('user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    type: text('type', {
      enum: ['slot_offer', 'offer_expired', 'payment_request', 'payment_confirmed', 'slot_confirmed'],
    }).notNull(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    actionUrl: text('action_url'),
    expiresAt: integer('expires_at'),
    readAt: integer('read_at'),
    createdAt: integer('created_at')
      .notNull()
      .default(sql`(unixepoch())`),
  },
  (table) => [
    index('notifications_user_idx').on(table.userId),
    index('notifications_user_read_idx').on(table.userId, table.readAt),
  ]
);

export const sessionGuests = sqliteTable(
  'session_guests',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    hostUserId: text('host_user_id')
      .notNull()
      .references(() => users.id, { onDelete: 'cascade' }),
    guestName: text('guest_name').notNull(),
    guestVenueAccountName: text('guest_venue_account_name').notNull(),
    paymentStatus: text('payment_status', { enum: ['pending', 'sent', 'confirmed'] })
      .notNull()
      .default('pending'),
    ...timestamps,
  },
  (table) => [
    index('session_guests_session_idx').on(table.sessionId),
    index('session_guests_host_idx').on(table.hostUserId),
  ]
);

export const sessionEvents = sqliteTable(
  'session_events',
  {
    id: text('id').primaryKey(),
    sessionId: text('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    actorUserId: text('actor_user_id').references(() => users.id, { onDelete: 'set null' }),
    eventType: text('event_type', {
      enum: ['created', 'updated', 'cancelled', 'started', 'completed'],
    }).notNull(),
    metadataJson: text('metadata_json'),
    createdAt: integer('created_at', { mode: 'timestamp_ms' })
      .notNull()
      .default(sql`(unixepoch() * 1000)`),
  },
  (table) => [index('session_events_session_idx').on(table.sessionId)]
);
