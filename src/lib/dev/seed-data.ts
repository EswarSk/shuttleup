import type { groups, groupMemberships, groupVenues, sessionParticipants, sessions, users, venues } from '@/db/schema';
import { createId } from '@/lib/id';

type UserInsert = typeof users.$inferInsert;
type GroupInsert = typeof groups.$inferInsert;
type GroupMembershipInsert = typeof groupMemberships.$inferInsert;
type VenueInsert = typeof venues.$inferInsert;
type GroupVenueInsert = typeof groupVenues.$inferInsert;
type SessionInsert = typeof sessions.$inferInsert;
type SessionParticipantInsert = typeof sessionParticipants.$inferInsert;

export type SeedCredential = {
  email: string;
  password: string;
  userId: string;
};

function hoursFromNow(hours: number): Date {
  return new Date(Date.now() + hours * 60 * 60 * 1000);
}

function addMinutes(date: Date, minutes: number): Date {
  return new Date(date.getTime() + minutes * 60 * 1000);
}

function nextWeekdayAt(weekday: number, hour: number, minute = 0): Date {
  const now = new Date();
  const target = new Date(now);
  target.setSeconds(0, 0);
  target.setHours(hour, minute, 0, 0);

  const currentWeekday = target.getDay();
  let deltaDays = (weekday - currentWeekday + 7) % 7;

  if (deltaDays === 0 && target <= now) {
    deltaDays = 7;
  }

  target.setDate(target.getDate() + deltaDays);
  return target;
}

export const seedCredentials: SeedCredential[] = [
  { email: 'eswara@local.test', password: 'password123', userId: 'user-organizer' },
  { email: 'aaron@local.test', password: 'password123', userId: 'user-aaron' },
  { email: 'maya@local.test', password: 'password123', userId: 'user-maya' },
  { email: 'joel@local.test', password: 'password123', userId: 'user-joel' },
];

const userIds = {
  organizer: 'user-organizer',
  aaron: 'user-aaron',
  maya: 'user-maya',
  joel: 'user-joel',
  priya: 'user-priya',
  luis: 'user-luis',
  nina: 'user-nina',
};

const venueIds = {
  downtown: 'venue-downtown',
  riverside: 'venue-riverside',
};

const groupIds = {
  downtownClub: 'group-downtown-club',
};

const sessionIds = {
  tuesdayOpen: 'session-tuesday-open',
  saturdayFull: 'session-saturday-ladder',
};

export const seedUsers: UserInsert[] = [
  {
    id: userIds.organizer,
    fullName: 'Eswara Demo',
    email: 'eswara@local.test',
    skillLevel: 'advanced',
    status: 'active',
  },
  {
    id: userIds.aaron,
    fullName: 'Aaron Chen',
    email: 'aaron@local.test',
    skillLevel: 'intermediate',
    status: 'active',
  },
  {
    id: userIds.maya,
    fullName: 'Maya Patel',
    email: 'maya@local.test',
    skillLevel: 'advanced',
    status: 'active',
  },
  {
    id: userIds.joel,
    fullName: 'Joel Rivera',
    email: 'joel@local.test',
    skillLevel: 'intermediate',
    status: 'active',
  },
  {
    id: userIds.priya,
    fullName: 'Priya Menon',
    email: 'priya@local.test',
    skillLevel: 'competitive',
    status: 'active',
  },
  {
    id: userIds.luis,
    fullName: 'Luis Gomez',
    email: 'luis@local.test',
    skillLevel: 'beginner',
    status: 'active',
  },
  {
    id: userIds.nina,
    fullName: 'Nina Park',
    email: 'nina@local.test',
    skillLevel: 'intermediate',
    status: 'active',
  },
];

export const seedGroups: GroupInsert[] = [
  {
    id: groupIds.downtownClub,
    name: 'Downtown Badminton Club',
    slug: 'downtown-badminton-club',
    inviteCode: 'DTOWN123',
    description: 'Weeknight doubles and weekend competitive play in the city.',
    homeRegion: 'Boston Metro',
    createdByUserId: userIds.organizer,
    status: 'active',
  },
];

export const seedMemberships: GroupMembershipInsert[] = seedUsers.map((user) => ({
  id: createId(),
  groupId: groupIds.downtownClub,
  userId: user.id,
  role: user.id === userIds.organizer ? 'admin' : 'member',
  membershipStatus: 'active',
  joinedAt: hoursFromNow(-240),
}));

export const seedVenues: VenueInsert[] = [
  {
    id: venueIds.downtown,
    name: 'Downtown Racquet Center',
    address: '123 Main St, Boston, MA',
    courtCount: 4,
    venueType: 'indoor',
    notes: 'Reliable weekday booking spot.',
    createdByUserId: userIds.organizer,
  },
  {
    id: venueIds.riverside,
    name: 'Riverside Sports Hall',
    address: '44 River Rd, Cambridge, MA',
    courtCount: 6,
    venueType: 'indoor',
    notes: 'Larger hall used for weekend sessions.',
    createdByUserId: userIds.organizer,
  },
];

export const seedGroupVenues: GroupVenueInsert[] = [
  {
    id: createId(),
    groupId: groupIds.downtownClub,
    venueId: venueIds.downtown,
    isDefault: true,
    nickname: 'Weeknight home court',
  },
  {
    id: createId(),
    groupId: groupIds.downtownClub,
    venueId: venueIds.riverside,
    isDefault: false,
    nickname: 'Weekend overflow venue',
  },
];

const tuesdayStart = nextWeekdayAt(2, 19, 0);
const saturdayStart = nextWeekdayAt(6, 10, 0);

export const seedSessions: SessionInsert[] = [
  {
    id: sessionIds.tuesdayOpen,
    groupId: groupIds.downtownClub,
    venueId: venueIds.downtown,
    title: 'Tuesday Open Doubles',
    sessionDate: tuesdayStart,
    startAt: tuesdayStart,
    endAt: addMinutes(tuesdayStart, 120),
    timezone: 'America/New_York',
    sessionType: 'doubles',
    maxPlayers: 8,
    courtsBooked: 2,
    costPerPlayer: 8,
    waitlistMode: 'auto_confirm',
    autoPromoteEnabled: true,
    notes: 'Bring feather shuttles if you have them.',
    sessionStatus: 'upcoming',
    createdByUserId: userIds.organizer,
  },
  {
    id: sessionIds.saturdayFull,
    groupId: groupIds.downtownClub,
    venueId: venueIds.riverside,
    title: 'Saturday Ladder Session',
    sessionDate: saturdayStart,
    startAt: saturdayStart,
    endAt: addMinutes(saturdayStart, 150),
    timezone: 'America/New_York',
    sessionType: 'doubles',
    maxPlayers: 4,
    courtsBooked: 2,
    costPerPlayer: 12,
    waitlistMode: 'offer_then_confirm',
    autoPromoteEnabled: true,
    promotionWindowMinutes: 20,
    notes: 'Competitive games. Arrive 10 minutes early.',
    sessionStatus: 'upcoming',
    createdByUserId: userIds.organizer,
  },
];

export const seedParticipants: SessionParticipantInsert[] = [
  {
    id: createId(),
    sessionId: sessionIds.tuesdayOpen,
    userId: userIds.organizer,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-12),
    confirmedAt: hoursFromNow(-12),
    source: 'organizer',
  },
  {
    id: createId(),
    sessionId: sessionIds.tuesdayOpen,
    userId: userIds.aaron,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-8),
    confirmedAt: hoursFromNow(-8),
    source: 'self_service',
  },
  {
    id: createId(),
    sessionId: sessionIds.tuesdayOpen,
    userId: userIds.maya,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-6),
    confirmedAt: hoursFromNow(-6),
    source: 'self_service',
  },
  {
    id: createId(),
    sessionId: sessionIds.saturdayFull,
    userId: userIds.organizer,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-18),
    confirmedAt: hoursFromNow(-18),
    source: 'organizer',
  },
  {
    id: createId(),
    sessionId: sessionIds.saturdayFull,
    userId: userIds.priya,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-16),
    confirmedAt: hoursFromNow(-16),
    source: 'self_service',
  },
  {
    id: createId(),
    sessionId: sessionIds.saturdayFull,
    userId: userIds.joel,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-15),
    confirmedAt: hoursFromNow(-15),
    source: 'self_service',
  },
  {
    id: createId(),
    sessionId: sessionIds.saturdayFull,
    userId: userIds.nina,
    responseStatus: 'confirmed',
    respondedAt: hoursFromNow(-14),
    confirmedAt: hoursFromNow(-14),
    source: 'self_service',
  },
  {
    id: createId(),
    sessionId: sessionIds.saturdayFull,
    userId: userIds.luis,
    responseStatus: 'waitlisted',
    waitlistPosition: 1,
    waitlistedAt: hoursFromNow(-10),
    respondedAt: hoursFromNow(-10),
    source: 'self_service',
  },
  {
    id: createId(),
    sessionId: sessionIds.saturdayFull,
    userId: userIds.aaron,
    responseStatus: 'waitlisted',
    waitlistPosition: 2,
    waitlistedAt: hoursFromNow(-9),
    respondedAt: hoursFromNow(-9),
    source: 'self_service',
  },
];
