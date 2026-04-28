import type { groupMemberships, groupVenues, sessionParticipants, sessions, users, venues, groups } from '@/db/schema';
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
  if (deltaDays === 0 && target <= now) deltaDays = 7;
  target.setDate(target.getDate() + deltaDays);
  return target;
}

// ─── Sign-in credentials ─────────────────────────────────────────────────────
export const seedCredentials: SeedCredential[] = [
  { email: 'eswara@bgf.local', password: 'password123', userId: 'user-eswara' },
  { email: 'shyam@bgf.local',  password: 'password123', userId: 'user-shyam'  },
  { email: 'arushi@bgf.local', password: 'password123', userId: 'user-arushi' },
  { email: 'akshay@bgf.local', password: 'password123', userId: 'user-akshay' },
];

// ─── Users ────────────────────────────────────────────────────────────────────
// Real names sourced from BGF Friday WhatsApp group.
// Sign-in users first, then the wider player pool.
export const seedUsers: UserInsert[] = [
  // Sign-in users
  { id: 'user-eswara',   fullName: 'Eswara Vegi',             email: 'eswara@bgf.local',   skillLevel: 'advanced',     status: 'active', venueAccountName: 'Eswara Vegi' },
  { id: 'user-shyam',    fullName: 'Shyamsundar Kaliaperumal',email: 'shyam@bgf.local',    skillLevel: 'competitive',  status: 'active', venueAccountName: 'Shyamsundar Kaliaperumal' },
  { id: 'user-arushi',   fullName: 'Arushi Sharma',           email: 'arushi@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: null },
  { id: 'user-akshay',   fullName: 'Akshay G Menon',          email: 'akshay@bgf.local',   skillLevel: 'advanced',     status: 'active', venueAccountName: 'Akshay G Menon' },

  // Core BGF players — confirmed, payment confirmed
  { id: 'user-rohit',    fullName: 'Rohit Dhage',             email: 'rohit@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Rohit Dhage' },
  { id: 'user-swati',    fullName: 'Swati Mutyala',           email: 'swati@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Swati Mutyala' },
  { id: 'user-tejas',    fullName: 'Tejas Patel',             email: 'tejas@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Tejas Patel' },
  { id: 'user-ravi',     fullName: 'Ravi Kiran',              email: 'ravi@bgf.local',     skillLevel: 'advanced',     status: 'active', venueAccountName: 'Ravi Kiran' },
  { id: 'user-kedar',    fullName: 'Kedar Marathe',           email: 'kedar@bgf.local',    skillLevel: 'advanced',     status: 'active', venueAccountName: 'Kedar Marathe' },
  { id: 'user-sreekanth',fullName: 'Sreekanth Kumar',         email: 'sreekanth@bgf.local',skillLevel: 'intermediate', status: 'active', venueAccountName: 'Sreekanth Kumar' },
  { id: 'user-nirmal',   fullName: 'Nirmal Raj',              email: 'nirmal@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Nirmal Raj' },
  { id: 'user-govind',   fullName: 'Govindraj Desai',         email: 'govind@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Govindraj Desai' },

  // Confirmed, payment sent
  { id: 'user-purnima',  fullName: 'Purnima Bhukya',          email: 'purnima@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Purnima Bhukya' },
  { id: 'user-jani',     fullName: 'Jani Pasha Mohammed',     email: 'jani@bgf.local',     skillLevel: 'intermediate', status: 'active', venueAccountName: 'Jani Pasha Mohammed' },
  { id: 'user-krupa',    fullName: 'Krupa Nagda',             email: 'krupa@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Krupa Nagda' },
  { id: 'user-vaibhav',  fullName: 'Vaibhav Kulkarni',        email: 'vaibhav@bgf.local',  skillLevel: 'advanced',     status: 'active', venueAccountName: 'Vaibhav K' },
  { id: 'user-muruli',   fullName: 'Muruli Srinivasa',        email: 'muruli@bgf.local',   skillLevel: 'competitive',  status: 'active', venueAccountName: 'Muruli Srinivasa' },
  { id: 'user-balaji',   fullName: 'Balaji Venkatesh',        email: 'balaji@bgf.local',   skillLevel: 'competitive',  status: 'active', venueAccountName: 'Balaji Venkatesh' },
  { id: 'user-samarth',  fullName: 'Samarth Desai',           email: 'samarth@bgf.local',  skillLevel: 'advanced',     status: 'active', venueAccountName: 'Samarth Desai' },
  { id: 'user-sahil',    fullName: 'Sahil Agrawal',           email: 'sahil@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Sahil Agrawal' },
  { id: 'user-christian',fullName: 'Christian Mukesh',        email: 'christian@bgf.local',skillLevel: 'intermediate', status: 'active', venueAccountName: 'Christian Mukesh' },
  { id: 'user-sakeena',  fullName: 'Sakeena Begum',           email: 'sakeena@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Sakeena Begum' },
  { id: 'user-kp',       fullName: 'Krishna Prasad',          email: 'kp@bgf.local',       skillLevel: 'advanced',     status: 'active', venueAccountName: 'KP' },
  { id: 'user-amritha',  fullName: 'Amritha Pritam',          email: 'amritha@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Amritha Pritam' },
  { id: 'user-akash-s',  fullName: 'Akash Sambrekar',         email: 'akash.s@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Akash Sambrekar' },
  { id: 'user-ruchita',  fullName: 'Ruchita Kulkarni',        email: 'ruchita@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Ruchita Kulkarni' },
  { id: 'user-vinay',    fullName: 'Vinay Krishna Amchinadka',email: 'vinay@bgf.local',    skillLevel: 'advanced',     status: 'active', venueAccountName: 'Vinay Krishna Amchinadka' },
  { id: 'user-surya',    fullName: 'Surya Boddu',             email: 'surya@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Surya Boddu' },
  { id: 'user-raviteja', fullName: 'Reddy Raviteja',          email: 'raviteja@bgf.local', skillLevel: 'competitive',  status: 'active', venueAccountName: 'Reddy Raviteja' },
  { id: 'user-hamza',    fullName: 'Hamza Hasan Farooqi',     email: 'hamza@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Hamza Hasan Farooqi' },
  { id: 'user-akshay-r', fullName: 'Akshay Rajopadhye',       email: 'akshay.r@bgf.local', skillLevel: 'advanced',     status: 'active', venueAccountName: 'Akshay Rajopadhye' },
  { id: 'user-fareen',   fullName: 'Fareen Ahmed',            email: 'fareen@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Fareen Ahmed' },
  { id: 'user-salil',    fullName: 'Salil Kulkarni',          email: 'salil@bgf.local',    skillLevel: 'advanced',     status: 'active', venueAccountName: 'Salil K' },

  // Confirmed, payment pending
  { id: 'user-siddhant', fullName: 'Siddhant Poojary',        email: 'siddhant@bgf.local', skillLevel: 'intermediate', status: 'active', venueAccountName: 'Siddhant Poojary' },
  { id: 'user-yukti',    fullName: 'Yukti Sharma',            email: 'yukti@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Yukti Sharma' },
  { id: 'user-bharat',   fullName: 'Bharat Edupghanti',       email: 'bharat@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Bharat Edupghanti' },
  { id: 'user-shubham',  fullName: 'Shubham Jitendra Shinde', email: 'shubham@bgf.local',  skillLevel: 'beginner',     status: 'active', venueAccountName: 'Shubham Jitendra Shinde' },
  { id: 'user-vikas',    fullName: 'Vikas S Dev',             email: 'vikas@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Vikas S Dev' },
  { id: 'user-mani',     fullName: 'Manikandan M P',          email: 'mani@bgf.local',     skillLevel: 'advanced',     status: 'active', venueAccountName: 'Manikandan M P' },
  { id: 'user-cindy',    fullName: 'Cindy Cheng',             email: 'cindy@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Cindy Cheng' },
  { id: 'user-moiz',     fullName: 'Moiz Shaikh',             email: 'moiz@bgf.local',     skillLevel: 'intermediate', status: 'active', venueAccountName: 'Moiz Shaikh' },
  { id: 'user-aabha',    fullName: 'Aabha Anjikar',           email: 'aabha@bgf.local',    skillLevel: 'beginner',     status: 'active', venueAccountName: 'Aabha Anjikar' },
  { id: 'user-pradeep',  fullName: 'Pradeep Kannan',          email: 'pradeep@bgf.local',  skillLevel: 'advanced',     status: 'active', venueAccountName: 'Pradeep Kannan' },
  { id: 'user-ashmeet',  fullName: 'Ashmeet Kaur Chhabra',    email: 'ashmeet@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Ashmeet Kaur Chhabra' },
  { id: 'user-siva',     fullName: 'Siva Subramaniam',        email: 'siva@bgf.local',     skillLevel: 'advanced',     status: 'active', venueAccountName: 'Siva Subramaniam' },
  { id: 'user-ragavi',   fullName: 'Ragavi Shanmugam',        email: 'ragavi@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Ragavi Shanmugam' },
  { id: 'user-siddharth',fullName: 'Siddharth Nair',          email: 'siddharth@bgf.local',skillLevel: 'advanced',     status: 'active', venueAccountName: 'Siddharth Nair' },
  { id: 'user-rahul',    fullName: 'Rahul Sharma',            email: 'rahul@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Rahul Sharma' },
  { id: 'user-diksha',   fullName: 'Diksha Mehta',            email: 'diksha@bgf.local',   skillLevel: 'beginner',     status: 'active', venueAccountName: 'Diksha Mehta' },
  { id: 'user-ananya',   fullName: 'Ananya Krishnan',         email: 'ananya@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Ananya Krishnan' },
  { id: 'user-deepak',   fullName: 'Deepak Nair',             email: 'deepak@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Deepak Nair' },
  { id: 'user-ramesh',   fullName: 'Ramesh Iyer',             email: 'ramesh@bgf.local',   skillLevel: 'advanced',     status: 'active', venueAccountName: 'Ramesh Iyer' },
  { id: 'user-pooja',    fullName: 'Pooja Venkataraman',      email: 'pooja@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Pooja Venkataraman' },
  { id: 'user-kiran',    fullName: 'Kiran Reddy Pedapenki',   email: 'kiran@bgf.local',    skillLevel: 'competitive',  status: 'active', venueAccountName: 'Kiran Reddy' },
  { id: 'user-ankit',    fullName: 'Ankit Gupta',             email: 'ankit@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Ankit Gupta' },
  { id: 'user-sunitha',  fullName: 'Sunitha Kumar',           email: 'sunitha@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Sunitha Kumar' },
  { id: 'user-naveen',   fullName: 'Naveen Choudhary',        email: 'naveen@bgf.local',   skillLevel: 'advanced',     status: 'active', venueAccountName: 'Naveen Choudhary' },
  { id: 'user-meera',    fullName: 'Meera Pillai',            email: 'meera@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Meera Pillai' },
  { id: 'user-dhruv',    fullName: 'Dhruv Patel',             email: 'dhruv@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Dhruv Patel' },
  { id: 'user-priyanka', fullName: 'Priyanka Rao',            email: 'priyanka@bgf.local', skillLevel: 'beginner',     status: 'active', venueAccountName: 'Priyanka Rao' },
  { id: 'user-arun',     fullName: 'Arun Krishnamurthy',      email: 'arun@bgf.local',     skillLevel: 'advanced',     status: 'active', venueAccountName: 'Arun Krishnamurthy' },
  { id: 'user-kavya',    fullName: 'Kavya Nair',              email: 'kavya@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Kavya Nair' },
  { id: 'user-rohan',    fullName: 'Rohan Joshi',             email: 'rohan@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Rohan Joshi' },

  // Promoted pending
  { id: 'user-neha',     fullName: 'Neha Singh',              email: 'neha@bgf.local',     skillLevel: 'intermediate', status: 'active', venueAccountName: 'Neha Singh' },
  { id: 'user-sanjay',   fullName: 'Sanjay Bhat',             email: 'sanjay@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Sanjay Bhat' },

  // Waitlisted
  // arushi is already defined above (sign-in user, position 1)
  { id: 'user-divya',    fullName: 'Divya Prasad',            email: 'divya@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Divya Prasad' },
  { id: 'user-vikram',   fullName: 'Vikram Sharma',           email: 'vikram@bgf.local',   skillLevel: 'advanced',     status: 'active', venueAccountName: 'Vikram Sharma' },
  { id: 'user-leela',    fullName: 'Leela Krishnan',          email: 'leela@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Leela Krishnan' },
  { id: 'user-arjun',    fullName: 'Arjun Patel',             email: 'arjun@bgf.local',    skillLevel: 'advanced',     status: 'active', venueAccountName: 'Arjun Patel' },
  { id: 'user-tanvi',    fullName: 'Tanvi Kapoor',            email: 'tanvi@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Tanvi Kapoor' },
  { id: 'user-abhishek', fullName: 'Abhishek Jain',           email: 'abhishek@bgf.local', skillLevel: 'competitive',  status: 'active', venueAccountName: 'Abhishek Jain' },
  { id: 'user-nisha',    fullName: 'Nisha Mathur',            email: 'nisha@bgf.local',    skillLevel: 'beginner',     status: 'active', venueAccountName: 'Nisha Mathur' },
  { id: 'user-kartik',   fullName: 'Kartik Verma',            email: 'kartik@bgf.local',   skillLevel: 'intermediate', status: 'active', venueAccountName: 'Kartik Verma' },
  { id: 'user-suman',    fullName: 'Suman Das',               email: 'suman@bgf.local',    skillLevel: 'intermediate', status: 'active', venueAccountName: 'Suman Das' },
  { id: 'user-preethi',  fullName: 'Preethi Rajan',           email: 'preethi@bgf.local',  skillLevel: 'intermediate', status: 'active', venueAccountName: 'Preethi Rajan' },
  { id: 'user-mahesh',   fullName: 'Mahesh Subramanian',      email: 'mahesh@bgf.local',   skillLevel: 'advanced',     status: 'active', venueAccountName: 'Mahesh Subramanian' },
];

// ─── Groups ───────────────────────────────────────────────────────────────────
export const seedGroups: GroupInsert[] = [
  {
    id: 'group-bgf',
    name: 'BGF',
    slug: 'bgf',
    inviteCode: 'BGF2025',
    description: 'Bay Area Badminton Group — Friday, Monday, and weekend sessions at Synergy.',
    homeRegion: 'Bay Area, CA',
    createdByUserId: 'user-eswara',
    status: 'active',
  },
];

// ─── Memberships ──────────────────────────────────────────────────────────────
export const seedMemberships: GroupMembershipInsert[] = seedUsers.map((user) => ({
  id: createId(),
  groupId: 'group-bgf',
  userId: user.id,
  role: (user.id === 'user-eswara' || user.id === 'user-shyam') ? 'admin' : 'member',
  membershipStatus: 'active',
  joinedAt: hoursFromNow(-720),
}));

// ─── Venue ────────────────────────────────────────────────────────────────────
export const seedVenues: VenueInsert[] = [
  {
    id: 'venue-synergy',
    name: 'Synergy Sports Complex',
    address: '1125 Space Park Dr, Santa Clara, CA 95050',
    courtCount: 24,
    venueType: 'indoor',
    notes: 'Courts 1–8, 10–17, 21–24 available for BGF block bookings. Check in using your Synergy account name.',
    createdByUserId: 'user-eswara',
  },
];

export const seedGroupVenues: GroupVenueInsert[] = [
  {
    id: createId(),
    groupId: 'group-bgf',
    venueId: 'venue-synergy',
    isDefault: true,
    nickname: 'Synergy — main court block',
  },
];

// ─── Sessions ─────────────────────────────────────────────────────────────────
const fridayStart = nextWeekdayAt(5, 20, 0); // Friday 8 pm
const mondayStart = nextWeekdayAt(1, 20, 0); // Monday 8 pm

export const seedSessions: SessionInsert[] = [
  {
    id: 'session-bgf-friday',
    groupId: 'group-bgf',
    venueId: 'venue-synergy',
    title: 'BGF Friday',
    sessionDate: fridayStart,
    startAt: fridayStart,
    endAt: addMinutes(fridayStart, 120),
    timezone: 'America/Los_Angeles',
    sessionType: 'doubles',
    maxPlayers: 80,
    courtsBooked: 20,
    costPerPlayer: 20,
    waitlistMode: 'offer_then_confirm',
    autoPromoteEnabled: true,
    promotionWindowMinutes: 30,
    notes: 'Courts 1–8, 10–17, 21–24. Check in against your Synergy account name. Zelle $20 to Rohit Dhage before you arrive.',
    sessionStatus: 'upcoming',
    createdByUserId: 'user-eswara',
    paymentAmountCents: 2000,
    paymentRecipientName: 'Rohit Dhage',
    paymentRecipientZelle: '408-834-5033',
  },
  {
    id: 'session-bgf-monday',
    groupId: 'group-bgf',
    venueId: 'venue-synergy',
    title: 'BGF Monday',
    sessionDate: mondayStart,
    startAt: mondayStart,
    endAt: addMinutes(mondayStart, 120),
    timezone: 'America/Los_Angeles',
    sessionType: 'doubles',
    maxPlayers: 40,
    courtsBooked: 10,
    costPerPlayer: 20,
    waitlistMode: 'auto_confirm',
    autoPromoteEnabled: true,
    notes: 'Courts 1–5, 10–14. Feather shuttles provided. Zelle $20 to Tejas Patel.',
    sessionStatus: 'upcoming',
    createdByUserId: 'user-shyam',
    paymentAmountCents: 2000,
    paymentRecipientName: 'Tejas Patel',
    paymentRecipientZelle: '408-555-0142',
  },
];

// ─── Participants ─────────────────────────────────────────────────────────────
// Friday: 62 confirmed + 2 promoted_pending + 12 waitlisted = 76 entries
// Monday: 28 confirmed + 5 waitlisted = 33 entries

const offerToken1 = 'offer-neha-singh-001';
const offerToken2 = 'offer-sanjay-bhat-002';
const offerExpiry = Math.floor(Date.now() / 1000) + 25 * 60; // expires in 25 min

export const seedParticipants: SessionParticipantInsert[] = [
  // ── BGF Friday — confirmed, payment CONFIRMED ──────────────────────────────
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-eswara',   responseStatus: 'confirmed', source: 'organizer',    confirmedAt: hoursFromNow(-96), respondedAt: hoursFromNow(-96), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-shyam',    responseStatus: 'confirmed', source: 'organizer',    confirmedAt: hoursFromNow(-96), respondedAt: hoursFromNow(-96), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-rohit',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-90), respondedAt: hoursFromNow(-90), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-swati',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-88), respondedAt: hoursFromNow(-88), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-tejas',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-87), respondedAt: hoursFromNow(-87), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ravi',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-85), respondedAt: hoursFromNow(-85), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-kedar',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-84), respondedAt: hoursFromNow(-84), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-sreekanth',responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-83), respondedAt: hoursFromNow(-83), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-nirmal',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-82), respondedAt: hoursFromNow(-82), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-govind',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-80), respondedAt: hoursFromNow(-80), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-salil',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-79), respondedAt: hoursFromNow(-79), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-fareen',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-78), respondedAt: hoursFromNow(-78), paymentStatus: 'confirmed' },

  // ── BGF Friday — confirmed, payment SENT ───────────────────────────────────
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-akshay',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-76), respondedAt: hoursFromNow(-76), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-purnima',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-75), respondedAt: hoursFromNow(-75), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-jani',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-74), respondedAt: hoursFromNow(-74), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-krupa',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-73), respondedAt: hoursFromNow(-73), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-vaibhav',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-72), respondedAt: hoursFromNow(-72), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-muruli',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-71), respondedAt: hoursFromNow(-71), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-balaji',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-70), respondedAt: hoursFromNow(-70), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-samarth',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-69), respondedAt: hoursFromNow(-69), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-sahil',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-68), respondedAt: hoursFromNow(-68), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-christian',responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-67), respondedAt: hoursFromNow(-67), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-sakeena',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-66), respondedAt: hoursFromNow(-66), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-kp',       responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-65), respondedAt: hoursFromNow(-65), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-amritha',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-64), respondedAt: hoursFromNow(-64), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-akash-s',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-63), respondedAt: hoursFromNow(-63), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ruchita',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-62), respondedAt: hoursFromNow(-62), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-vinay',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-61), respondedAt: hoursFromNow(-61), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-surya',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-60), respondedAt: hoursFromNow(-60), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-raviteja', responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-59), respondedAt: hoursFromNow(-59), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-hamza',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-58), respondedAt: hoursFromNow(-58), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-akshay-r', responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-57), respondedAt: hoursFromNow(-57), paymentStatus: 'sent' },

  // ── BGF Friday — confirmed, payment PENDING ────────────────────────────────
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-siddhant', responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-55), respondedAt: hoursFromNow(-55), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-yukti',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-54), respondedAt: hoursFromNow(-54), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-bharat',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-53), respondedAt: hoursFromNow(-53), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-shubham',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-52), respondedAt: hoursFromNow(-52), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-vikas',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-51), respondedAt: hoursFromNow(-51), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-mani',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-50), respondedAt: hoursFromNow(-50), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-cindy',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-49), respondedAt: hoursFromNow(-49), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-moiz',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-48), respondedAt: hoursFromNow(-48), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-aabha',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-47), respondedAt: hoursFromNow(-47), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-pradeep',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-46), respondedAt: hoursFromNow(-46), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ashmeet',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-45), respondedAt: hoursFromNow(-45), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-siva',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-44), respondedAt: hoursFromNow(-44), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ragavi',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-43), respondedAt: hoursFromNow(-43), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-siddharth',responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-42), respondedAt: hoursFromNow(-42), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-rahul',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-41), respondedAt: hoursFromNow(-41), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-diksha',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-40), respondedAt: hoursFromNow(-40), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ananya',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-39), respondedAt: hoursFromNow(-39), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-deepak',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-38), respondedAt: hoursFromNow(-38), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ramesh',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-37), respondedAt: hoursFromNow(-37), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-pooja',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-36), respondedAt: hoursFromNow(-36), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-kiran',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-35), respondedAt: hoursFromNow(-35), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-ankit',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-34), respondedAt: hoursFromNow(-34), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-sunitha',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-33), respondedAt: hoursFromNow(-33), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-naveen',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-32), respondedAt: hoursFromNow(-32), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-meera',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-31), respondedAt: hoursFromNow(-31), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-dhruv',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-30), respondedAt: hoursFromNow(-30), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-priyanka', responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-29), respondedAt: hoursFromNow(-29), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-arun',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-28), respondedAt: hoursFromNow(-28), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-kavya',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-27), respondedAt: hoursFromNow(-27), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-rohan',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-26), respondedAt: hoursFromNow(-26), paymentStatus: 'pending' },

  // ── BGF Friday — promoted_pending (timed slot offers) ─────────────────────
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-neha',   responseStatus: 'promoted_pending', source: 'system', respondedAt: hoursFromNow(-1), waitlistedAt: hoursFromNow(-8), waitlistPosition: null, offerToken: offerToken1, offerExpiresAt: offerExpiry },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-sanjay', responseStatus: 'promoted_pending', source: 'system', respondedAt: hoursFromNow(-1), waitlistedAt: hoursFromNow(-7), waitlistPosition: null, offerToken: offerToken2, offerExpiresAt: offerExpiry + 300 },

  // ── BGF Friday — waitlisted ────────────────────────────────────────────────
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-arushi',   responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-6), waitlistedAt: hoursFromNow(-6), waitlistPosition: 1 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-divya',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-5), waitlistedAt: hoursFromNow(-5), waitlistPosition: 2 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-vikram',   responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-5), waitlistedAt: hoursFromNow(-5), waitlistPosition: 3 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-leela',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-4), waitlistedAt: hoursFromNow(-4), waitlistPosition: 4 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-arjun',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-4), waitlistedAt: hoursFromNow(-4), waitlistPosition: 5 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-tanvi',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-3), waitlistedAt: hoursFromNow(-3), waitlistPosition: 6 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-abhishek', responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-3), waitlistedAt: hoursFromNow(-3), waitlistPosition: 7 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-nisha',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-2), waitlistedAt: hoursFromNow(-2), waitlistPosition: 8 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-kartik',   responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-2), waitlistedAt: hoursFromNow(-2), waitlistPosition: 9 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-suman',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-2), waitlistedAt: hoursFromNow(-2), waitlistPosition: 10 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-preethi',  responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-1), waitlistedAt: hoursFromNow(-1), waitlistPosition: 11 },
  { id: createId(), sessionId: 'session-bgf-friday', userId: 'user-mahesh',   responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-1), waitlistedAt: hoursFromNow(-1), waitlistPosition: 12 },

  // ── BGF Monday — confirmed ─────────────────────────────────────────────────
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-shyam',    responseStatus: 'confirmed', source: 'organizer',    confirmedAt: hoursFromNow(-48), respondedAt: hoursFromNow(-48), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-eswara',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-47), respondedAt: hoursFromNow(-47), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-ravi',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-46), respondedAt: hoursFromNow(-46), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-kedar',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-45), respondedAt: hoursFromNow(-45), paymentStatus: 'confirmed' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-sreekanth',responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-44), respondedAt: hoursFromNow(-44), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-nirmal',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-43), respondedAt: hoursFromNow(-43), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-akshay',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-42), respondedAt: hoursFromNow(-42), paymentStatus: 'sent' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-sahil',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-41), respondedAt: hoursFromNow(-41), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-christian',responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-40), respondedAt: hoursFromNow(-40), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-sakeena',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-39), respondedAt: hoursFromNow(-39), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-kp',       responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-38), respondedAt: hoursFromNow(-38), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-amritha',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-37), respondedAt: hoursFromNow(-37), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-balaji',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-36), respondedAt: hoursFromNow(-36), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-raviteja', responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-35), respondedAt: hoursFromNow(-35), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-hamza',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-34), respondedAt: hoursFromNow(-34), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-siddhant', responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-33), respondedAt: hoursFromNow(-33), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-yukti',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-32), respondedAt: hoursFromNow(-32), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-vikas',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-31), respondedAt: hoursFromNow(-31), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-mani',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-30), respondedAt: hoursFromNow(-30), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-cindy',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-29), respondedAt: hoursFromNow(-29), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-moiz',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-28), respondedAt: hoursFromNow(-28), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-pradeep',  responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-27), respondedAt: hoursFromNow(-27), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-siva',     responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-26), respondedAt: hoursFromNow(-26), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-ragavi',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-25), respondedAt: hoursFromNow(-25), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-rahul',    responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-24), respondedAt: hoursFromNow(-24), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-deepak',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-23), respondedAt: hoursFromNow(-23), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-ramesh',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-22), respondedAt: hoursFromNow(-22), paymentStatus: 'pending' },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-naveen',   responseStatus: 'confirmed', source: 'self_service', confirmedAt: hoursFromNow(-21), respondedAt: hoursFromNow(-21), paymentStatus: 'pending' },

  // ── BGF Monday — waitlisted ────────────────────────────────────────────────
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-tanvi',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-5), waitlistedAt: hoursFromNow(-5), waitlistPosition: 1 },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-abhishek', responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-4), waitlistedAt: hoursFromNow(-4), waitlistPosition: 2 },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-kartik',   responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-3), waitlistedAt: hoursFromNow(-3), waitlistPosition: 3 },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-suman',    responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-2), waitlistedAt: hoursFromNow(-2), waitlistPosition: 4 },
  { id: createId(), sessionId: 'session-bgf-monday', userId: 'user-preethi',  responseStatus: 'waitlisted', source: 'self_service', respondedAt: hoursFromNow(-1), waitlistedAt: hoursFromNow(-1), waitlistPosition: 5 },
];
