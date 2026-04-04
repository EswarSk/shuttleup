import Database from 'better-sqlite3';

const dbPath = process.env.DATABASE_URL ?? './local.db';

type SessionDetailRow = {
  id: string;
  title: string;
  timezone: string;
  start_at: number;
  end_at: number;
  session_date: number;
  max_players: number;
  courts_booked: number;
  cost_per_player: number;
  waitlist_mode: 'auto_confirm' | 'offer_then_confirm';
  session_status: 'draft' | 'upcoming' | 'active' | 'completed' | 'cancelled';
  notes: string | null;
  venue_name: string | null;
  venue_address: string | null;
};

type ParticipantRow = {
  id: string;
  user_id: string;
  full_name: string;
  skill_level: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  response_status:
    | 'invited'
    | 'confirmed'
    | 'waitlisted'
    | 'declined'
    | 'cancelled'
    | 'no_show'
    | 'promoted_pending';
  waitlist_position: number | null;
  confirmed_at: number | null;
  waitlisted_at: number | null;
  cancelled_at: number | null;
  late_cancel_flag: number;
};

export type SessionParticipantView = {
  id: string;
  userId: string;
  fullName: string;
  skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
  responseStatus:
    | 'invited'
    | 'confirmed'
    | 'waitlisted'
    | 'declined'
    | 'cancelled'
    | 'no_show'
    | 'promoted_pending';
  waitlistPosition: number | null;
  confirmedAt: Date | null;
  waitlistedAt: Date | null;
  cancelledAt: Date | null;
  lateCancelFlag: boolean;
};

export type SessionDetail = {
  id: string;
  title: string;
  timezone: string;
  startAt: Date;
  endAt: Date;
  sessionDate: Date;
  maxPlayers: number;
  courtsBooked: number;
  costPerPlayer: number;
  waitlistMode: 'auto_confirm' | 'offer_then_confirm';
  sessionStatus: 'draft' | 'upcoming' | 'active' | 'completed' | 'cancelled';
  notes: string | null;
  venueName: string | null;
  venueAddress: string | null;
  confirmed: SessionParticipantView[];
  waitlisted: SessionParticipantView[];
  promotionPending: SessionParticipantView[];
  history: SessionParticipantView[];
};

function mapParticipant(row: ParticipantRow): SessionParticipantView {
  return {
    id: row.id,
    userId: row.user_id,
    fullName: row.full_name,
    skillLevel: row.skill_level,
    responseStatus: row.response_status,
    waitlistPosition: row.waitlist_position,
    confirmedAt: row.confirmed_at ? new Date(row.confirmed_at) : null,
    waitlistedAt: row.waitlisted_at ? new Date(row.waitlisted_at) : null,
    cancelledAt: row.cancelled_at ? new Date(row.cancelled_at) : null,
    lateCancelFlag: Boolean(row.late_cancel_flag),
  };
}

export function getSessionDetail(sessionId: string): SessionDetail | null {
  const sqlite = new Database(dbPath, { readonly: true });

  const sessionQuery = sqlite.prepare(`
    SELECT
      s.id,
      s.title,
      s.timezone,
      s.start_at,
      s.end_at,
      s.session_date,
      s.max_players,
      s.courts_booked,
      s.cost_per_player,
      s.waitlist_mode,
      s.session_status,
      s.notes,
      v.name AS venue_name,
      v.address AS venue_address
    FROM sessions s
    LEFT JOIN venues v ON v.id = s.venue_id
    WHERE s.id = ?
    LIMIT 1
  `);

  const participantQuery = sqlite.prepare(`
    SELECT
      sp.id,
      sp.user_id,
      u.full_name,
      u.skill_level,
      sp.response_status,
      sp.waitlist_position,
      sp.confirmed_at,
      sp.waitlisted_at,
      sp.cancelled_at,
      sp.late_cancel_flag
    FROM session_participants sp
    INNER JOIN users u ON u.id = sp.user_id
    WHERE sp.session_id = ?
    ORDER BY
      CASE
        WHEN sp.response_status = 'confirmed' THEN 0
        WHEN sp.response_status = 'promoted_pending' THEN 1
        WHEN sp.response_status = 'waitlisted' THEN 2
        WHEN sp.response_status = 'cancelled' THEN 3
        ELSE 4
      END ASC,
      sp.waitlist_position ASC,
      u.full_name ASC
  `);

  const sessionRow = sessionQuery.get(sessionId) as SessionDetailRow | undefined;

  if (!sessionRow) {
    sqlite.close();
    return null;
  }

  const participants = (participantQuery.all(sessionId) as ParticipantRow[]).map(mapParticipant);
  sqlite.close();

  return {
    id: sessionRow.id,
    title: sessionRow.title,
    timezone: sessionRow.timezone,
    startAt: new Date(sessionRow.start_at),
    endAt: new Date(sessionRow.end_at),
    sessionDate: new Date(sessionRow.session_date),
    maxPlayers: sessionRow.max_players,
    courtsBooked: sessionRow.courts_booked,
    costPerPlayer: sessionRow.cost_per_player,
    waitlistMode: sessionRow.waitlist_mode,
    sessionStatus: sessionRow.session_status,
    notes: sessionRow.notes,
    venueName: sessionRow.venue_name,
    venueAddress: sessionRow.venue_address,
    confirmed: participants.filter((participant) => participant.responseStatus === 'confirmed'),
    waitlisted: participants.filter((participant) => participant.responseStatus === 'waitlisted'),
    promotionPending: participants.filter((participant) => participant.responseStatus === 'promoted_pending'),
    history: participants.filter((participant) => participant.responseStatus === 'cancelled' || participant.responseStatus === 'no_show'),
  };
}
