import Database from 'better-sqlite3';

import {
  seedGroups,
  seedGroupVenues,
  seedMemberships,
  seedParticipants,
  seedSessions,
  seedUsers,
  seedVenues,
} from '@/lib/dev/seed-data';

const dbPath = process.env.DATABASE_URL ?? './local.db';

function main() {
  const sqlite = new Database(dbPath);
  sqlite.pragma('foreign_keys = ON');

  const insertUser = sqlite.prepare(`
    INSERT OR REPLACE INTO users (id, full_name, email, avatar_url, skill_level, status)
    VALUES (@id, @fullName, @email, @avatarUrl, @skillLevel, @status)
  `);

  const insertGroup = sqlite.prepare(`
    INSERT OR REPLACE INTO groups (id, name, slug, invite_code, description, home_region, created_by_user_id, status)
    VALUES (@id, @name, @slug, @inviteCode, @description, @homeRegion, @createdByUserId, @status)
  `);

  const insertMembership = sqlite.prepare(`
    INSERT OR REPLACE INTO group_memberships (id, group_id, user_id, role, membership_status, joined_at)
    VALUES (@id, @groupId, @userId, @role, @membershipStatus, @joinedAt)
  `);

  const insertVenue = sqlite.prepare(`
    INSERT OR REPLACE INTO venues (id, name, address, court_count, venue_type, notes, created_by_user_id)
    VALUES (@id, @name, @address, @courtCount, @venueType, @notes, @createdByUserId)
  `);

  const insertGroupVenue = sqlite.prepare(`
    INSERT OR REPLACE INTO group_venues (id, group_id, venue_id, is_default, nickname)
    VALUES (@id, @groupId, @venueId, @isDefault, @nickname)
  `);

  const insertSession = sqlite.prepare(`
    INSERT OR REPLACE INTO sessions (
      id, group_id, venue_id, title, session_date, start_at, end_at, timezone,
      session_type, max_players, courts_booked, cost_per_player, waitlist_mode,
      auto_promote_enabled, promotion_window_minutes, notes, session_status, created_by_user_id
    ) VALUES (
      @id, @groupId, @venueId, @title, @sessionDate, @startAt, @endAt, @timezone,
      @sessionType, @maxPlayers, @courtsBooked, @costPerPlayer, @waitlistMode,
      @autoPromoteEnabled, @promotionWindowMinutes, @notes, @sessionStatus, @createdByUserId
    )
  `);

  const insertParticipant = sqlite.prepare(`
    INSERT OR REPLACE INTO session_participants (
      id, session_id, user_id, response_status, waitlist_position, waitlisted_at,
      responded_at, confirmed_at, cancelled_at, cancellation_type, late_cancel_flag, source, notes
    ) VALUES (
      @id, @sessionId, @userId, @responseStatus, @waitlistPosition, @waitlistedAt,
      @respondedAt, @confirmedAt, @cancelledAt, @cancellationType, @lateCancelFlag, @source, @notes
    )
  `);

  const transaction = sqlite.transaction(() => {
    for (const row of seedUsers) {
      insertUser.run({
        id: row.id,
        fullName: row.fullName,
        email: row.email ?? null,
        avatarUrl: row.avatarUrl ?? null,
        skillLevel: row.skillLevel,
        status: row.status,
      });
    }
    for (const row of seedGroups) {
      insertGroup.run({
        id: row.id,
        name: row.name,
        slug: row.slug,
        inviteCode: row.inviteCode,
        description: row.description ?? null,
        homeRegion: row.homeRegion ?? null,
        createdByUserId: row.createdByUserId,
        status: row.status,
      });
    }
    for (const row of seedMemberships) insertMembership.run({
      ...row,
      joinedAt: row.joinedAt ? row.joinedAt.getTime() : null,
    });
    for (const row of seedVenues) {
      insertVenue.run({
        id: row.id,
        name: row.name,
        address: row.address,
        courtCount: row.courtCount,
        venueType: row.venueType ?? null,
        notes: row.notes ?? null,
        createdByUserId: row.createdByUserId ?? null,
      });
    }
    for (const row of seedGroupVenues) insertGroupVenue.run({
      ...row,
      isDefault: row.isDefault ? 1 : 0,
    });
    for (const row of seedSessions) {
      insertSession.run({
        id: row.id,
        groupId: row.groupId,
        venueId: row.venueId ?? null,
        title: row.title,
        sessionDate: row.sessionDate.getTime(),
        startAt: row.startAt.getTime(),
        endAt: row.endAt.getTime(),
        timezone: row.timezone,
        sessionType: row.sessionType,
        maxPlayers: row.maxPlayers,
        courtsBooked: row.courtsBooked,
        costPerPlayer: row.costPerPlayer,
        waitlistMode: row.waitlistMode,
        autoPromoteEnabled: row.autoPromoteEnabled ? 1 : 0,
        promotionWindowMinutes: row.promotionWindowMinutes ?? null,
        notes: row.notes ?? null,
        sessionStatus: row.sessionStatus,
        createdByUserId: row.createdByUserId ?? null,
      });
    }
    for (const row of seedParticipants) {
      insertParticipant.run({
        id: row.id,
        sessionId: row.sessionId,
        userId: row.userId,
        responseStatus: row.responseStatus,
        waitlistPosition: row.waitlistPosition ?? null,
        waitlistedAt: row.waitlistedAt ? row.waitlistedAt.getTime() : null,
        respondedAt: row.respondedAt ? row.respondedAt.getTime() : null,
        confirmedAt: row.confirmedAt ? row.confirmedAt.getTime() : null,
        cancelledAt: row.cancelledAt ? row.cancelledAt.getTime() : null,
        cancellationType: row.cancellationType ?? null,
        lateCancelFlag: row.lateCancelFlag ? 1 : 0,
        source: row.source,
        notes: row.notes ?? null,
      });
    }
  });

  transaction();
  sqlite.close();

  console.log(`Seeded database at ${dbPath}`);
}

main();
