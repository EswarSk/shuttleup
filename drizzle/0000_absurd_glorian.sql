CREATE TABLE `group_memberships` (
	`id` text PRIMARY KEY NOT NULL,
	`group_id` text NOT NULL,
	`user_id` text NOT NULL,
	`role` text DEFAULT 'member' NOT NULL,
	`membership_status` text DEFAULT 'active' NOT NULL,
	`joined_at` integer,
	`left_at` integer,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `group_memberships_group_user_unique` ON `group_memberships` (`group_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `group_memberships_group_idx` ON `group_memberships` (`group_id`);--> statement-breakpoint
CREATE INDEX `group_memberships_user_idx` ON `group_memberships` (`user_id`);--> statement-breakpoint
CREATE TABLE `group_venues` (
	`id` text PRIMARY KEY NOT NULL,
	`group_id` text NOT NULL,
	`venue_id` text NOT NULL,
	`is_default` integer DEFAULT false NOT NULL,
	`nickname` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `group_venues_group_venue_unique` ON `group_venues` (`group_id`,`venue_id`);--> statement-breakpoint
CREATE INDEX `group_venues_group_idx` ON `group_venues` (`group_id`);--> statement-breakpoint
CREATE TABLE `groups` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`invite_code` text NOT NULL,
	`description` text,
	`home_region` text,
	`created_by_user_id` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE no action
);
--> statement-breakpoint
CREATE UNIQUE INDEX `groups_slug_unique` ON `groups` (`slug`);--> statement-breakpoint
CREATE UNIQUE INDEX `groups_invite_code_unique` ON `groups` (`invite_code`);--> statement-breakpoint
CREATE TABLE `recurring_session_templates` (
	`id` text PRIMARY KEY NOT NULL,
	`group_id` text NOT NULL,
	`venue_id` text,
	`title` text NOT NULL,
	`weekday` integer NOT NULL,
	`start_time` text NOT NULL,
	`end_time` text NOT NULL,
	`timezone` text NOT NULL,
	`session_type` text DEFAULT 'doubles' NOT NULL,
	`default_max_players` integer DEFAULT 8 NOT NULL,
	`default_courts_booked` integer DEFAULT 2 NOT NULL,
	`default_cost_per_player` real DEFAULT 0 NOT NULL,
	`recurrence_rule` text,
	`active_from` integer,
	`active_until` integer,
	`created_by_user_id` text NOT NULL,
	`is_active` integer DEFAULT true NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE restrict
);
--> statement-breakpoint
CREATE TABLE `session_events` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`actor_user_id` text,
	`event_type` text NOT NULL,
	`metadata_json` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`actor_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `session_events_session_idx` ON `session_events` (`session_id`);--> statement-breakpoint
CREATE TABLE `session_participant_events` (
	`id` text PRIMARY KEY NOT NULL,
	`session_participant_id` text NOT NULL,
	`session_id` text NOT NULL,
	`actor_user_id` text,
	`event_type` text NOT NULL,
	`metadata_json` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`session_participant_id`) REFERENCES `session_participants`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`actor_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `participant_events_participant_idx` ON `session_participant_events` (`session_participant_id`);--> statement-breakpoint
CREATE INDEX `participant_events_session_idx` ON `session_participant_events` (`session_id`);--> statement-breakpoint
CREATE TABLE `session_participants` (
	`id` text PRIMARY KEY NOT NULL,
	`session_id` text NOT NULL,
	`user_id` text NOT NULL,
	`response_status` text NOT NULL,
	`waitlist_position` integer,
	`waitlisted_at` integer,
	`promotion_rank` integer,
	`promotion_expires_at` integer,
	`responded_at` integer,
	`confirmed_at` integer,
	`cancelled_at` integer,
	`cancellation_type` text,
	`late_cancel_flag` integer DEFAULT false NOT NULL,
	`source` text DEFAULT 'self_service' NOT NULL,
	`notes` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`session_id`) REFERENCES `sessions`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE UNIQUE INDEX `session_participants_session_user_unique` ON `session_participants` (`session_id`,`user_id`);--> statement-breakpoint
CREATE INDEX `session_participants_session_idx` ON `session_participants` (`session_id`);--> statement-breakpoint
CREATE INDEX `session_participants_status_idx` ON `session_participants` (`session_id`,`response_status`);--> statement-breakpoint
CREATE TABLE `sessions` (
	`id` text PRIMARY KEY NOT NULL,
	`group_id` text NOT NULL,
	`template_id` text,
	`venue_id` text,
	`title` text NOT NULL,
	`session_date` integer NOT NULL,
	`start_at` integer NOT NULL,
	`end_at` integer NOT NULL,
	`timezone` text NOT NULL,
	`session_type` text DEFAULT 'doubles' NOT NULL,
	`max_players` integer DEFAULT 8 NOT NULL,
	`courts_booked` integer DEFAULT 2 NOT NULL,
	`cost_per_player` real DEFAULT 0 NOT NULL,
	`waitlist_mode` text DEFAULT 'auto_confirm' NOT NULL,
	`auto_promote_enabled` integer DEFAULT true NOT NULL,
	`promotion_window_minutes` integer,
	`notes` text,
	`session_status` text DEFAULT 'upcoming' NOT NULL,
	`created_by_user_id` text,
	`cancelled_at` integer,
	`cancellation_reason` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`group_id`) REFERENCES `groups`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`template_id`) REFERENCES `recurring_session_templates`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "sessions_max_players_positive" CHECK("sessions"."max_players" > 0),
	CONSTRAINT "sessions_courts_booked_positive" CHECK("sessions"."courts_booked" > 0)
);
--> statement-breakpoint
CREATE INDEX `sessions_group_idx` ON `sessions` (`group_id`);--> statement-breakpoint
CREATE INDEX `sessions_date_idx` ON `sessions` (`session_date`);--> statement-breakpoint
CREATE TABLE `users` (
	`id` text PRIMARY KEY NOT NULL,
	`full_name` text NOT NULL,
	`email` text,
	`avatar_url` text,
	`skill_level` text NOT NULL,
	`status` text DEFAULT 'active' NOT NULL,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL
);
--> statement-breakpoint
CREATE TABLE `venues` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`address` text NOT NULL,
	`lat` real,
	`lng` real,
	`court_count` integer DEFAULT 1 NOT NULL,
	`venue_type` text,
	`notes` text,
	`created_by_user_id` text,
	`created_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	`updated_at` integer DEFAULT (unixepoch() * 1000) NOT NULL,
	FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON UPDATE no action ON DELETE set null
);
