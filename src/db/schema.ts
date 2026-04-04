import { sql } from 'drizzle-orm';
import {
  check,
  integer,
  numeric,
  pgEnum,
  pgTable,
  text,
  timestamp,
  unique,
  uuid,
  varchar,
} from 'drizzle-orm/pg-core';

export const skillLevelEnum = pgEnum('skill_level', [
  'beginner',
  'intermediate',
  'advanced',
  'competitive',
]);

export const membershipRoleEnum = pgEnum('membership_role', ['admin', 'member']);

export const sessionTypeEnum = pgEnum('session_type', ['doubles', 'singles', 'mixed']);

export const sessionStatusEnum = pgEnum('session_status', ['upcoming', 'active', 'completed', 'cancelled']);

export const rsvpStatusEnum = pgEnum('rsvp_status', ['confirmed', 'waitlisted', 'declined', 'cancelled']);

export const profiles = pgTable('profiles', {
  id: uuid('id').defaultRandom().primaryKey(),
  fullName: varchar('full_name', { length: 50 }).notNull(),
  skillLevel: skillLevelEnum('skill_level').notNull(),
  eloRating: integer('elo_rating').notNull().default(1000),
  avatarUrl: text('avatar_url'),
  preferredDays: text('preferred_days').array().notNull().default([]),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const venues = pgTable('venues', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  address: text('address').notNull(),
  lat: numeric('lat', { precision: 10, scale: 7 }),
  lng: numeric('lng', { precision: 10, scale: 7 }),
  courtCount: integer('court_count').notNull().default(1),
  hourlyRate: numeric('hourly_rate', { precision: 10, scale: 2 }),
  addedBy: uuid('added_by').references(() => profiles.id, { onDelete: 'set null' }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const groups = pgTable('groups', {
  id: uuid('id').defaultRandom().primaryKey(),
  name: varchar('name', { length: 120 }).notNull(),
  slug: varchar('slug', { length: 120 }).notNull().unique(),
  inviteCode: varchar('invite_code', { length: 32 }).notNull().unique(),
  createdBy: uuid('created_by')
    .notNull()
    .references(() => profiles.id, { onDelete: 'restrict' }),
  defaultVenueId: uuid('default_venue_id').references(() => venues.id, { onDelete: 'set null' }),
  description: text('description'),
  maxMembers: integer('max_members').notNull().default(50),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const groupMemberships = pgTable(
  'group_memberships',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    role: membershipRoleEnum('role').notNull().default('member'),
    joinedAt: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.groupId, table.userId)]
);

export const sessions = pgTable(
  'sessions',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    groupId: uuid('group_id')
      .notNull()
      .references(() => groups.id, { onDelete: 'cascade' }),
    venueId: uuid('venue_id').references(() => venues.id, { onDelete: 'set null' }),
    date: timestamp('date', { mode: 'date' }).notNull(),
    startTime: varchar('start_time', { length: 5 }).notNull(),
    endTime: varchar('end_time', { length: 5 }).notNull(),
    sessionType: sessionTypeEnum('session_type').notNull().default('doubles'),
    maxPlayers: integer('max_players').notNull().default(8),
    costPerPlayer: numeric('cost_per_player', { precision: 10, scale: 2 }).notNull().default('0'),
    courtsBooked: integer('courts_booked').notNull().default(2),
    notes: text('notes'),
    status: sessionStatusEnum('status').notNull().default('upcoming'),
    createdBy: uuid('created_by').references(() => profiles.id, { onDelete: 'set null' }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [check('sessions_max_players_positive', sql`${table.maxPlayers} > 0`)]
);

export const rsvps = pgTable(
  'rsvps',
  {
    id: uuid('id').defaultRandom().primaryKey(),
    sessionId: uuid('session_id')
      .notNull()
      .references(() => sessions.id, { onDelete: 'cascade' }),
    userId: uuid('user_id')
      .notNull()
      .references(() => profiles.id, { onDelete: 'cascade' }),
    status: rsvpStatusEnum('status').notNull(),
    waitlistPosition: integer('waitlist_position'),
    confirmedAt: timestamp('confirmed_at', { withTimezone: true }),
    cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
    createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  },
  (table) => [unique().on(table.sessionId, table.userId)]
);
