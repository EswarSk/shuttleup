import Database from 'better-sqlite3';

const dbPath = process.env.DATABASE_URL ?? './local.db';

type SessionSummaryRow = {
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
  confirmed_count: number;
  waitlist_count: number;
  confirmed_names: string | null;
};

export type SessionSummary = {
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
  confirmedCount: number;
  waitlistCount: number;
  confirmedNames: string[];
};

export function getSessionSummaries(): SessionSummary[] {
  const sqlite = new Database(dbPath, { readonly: true });

  const query = sqlite.prepare(`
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
      v.address AS venue_address,
      SUM(CASE WHEN sp.response_status = 'confirmed' THEN 1 ELSE 0 END) AS confirmed_count,
      SUM(CASE WHEN sp.response_status = 'waitlisted' THEN 1 ELSE 0 END) AS waitlist_count,
      GROUP_CONCAT(CASE WHEN sp.response_status = 'confirmed' THEN u.full_name END, '||') AS confirmed_names
    FROM sessions s
    LEFT JOIN venues v ON v.id = s.venue_id
    LEFT JOIN session_participants sp ON sp.session_id = s.id
    LEFT JOIN users u ON u.id = sp.user_id
    GROUP BY s.id, v.name, v.address
    ORDER BY s.start_at ASC
  `);

  const rows = query.all() as SessionSummaryRow[];
  sqlite.close();

  return rows.map((row) => ({
    id: row.id,
    title: row.title,
    timezone: row.timezone,
    startAt: new Date(row.start_at),
    endAt: new Date(row.end_at),
    sessionDate: new Date(row.session_date),
    maxPlayers: row.max_players,
    courtsBooked: row.courts_booked,
    costPerPlayer: row.cost_per_player,
    waitlistMode: row.waitlist_mode,
    sessionStatus: row.session_status,
    notes: row.notes,
    venueName: row.venue_name,
    venueAddress: row.venue_address,
    confirmedCount: Number(row.confirmed_count ?? 0),
    waitlistCount: Number(row.waitlist_count ?? 0),
    confirmedNames: row.confirmed_names ? row.confirmed_names.split('||').filter(Boolean) : [],
  }));
}
