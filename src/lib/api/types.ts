import type { SessionDetail } from '@/lib/data/session-detail';
import type { SessionSummary } from '@/lib/data/session-list';

export type SessionsListResponse = {
  sessions: SessionSummary[];
};

export type SessionDetailResponse = {
  session: SessionDetail;
};

export type CurrentUserResponse = {
  user: {
    id: string;
    fullName: string;
    email?: string | null;
    avatarUrl?: string | null;
    skillLevel: 'beginner' | 'intermediate' | 'advanced' | 'competitive';
    status: 'active' | 'inactive';
    venueAccountName?: string | null;
  };
};

export type SessionPublicResponse = {
  name: string;
  date: string;
  time: string;
  spots_remaining: number;
  waitlist_depth: number;
  status: string;
};

export type SessionAdminResponse = {
  session_id: string;
  title: string;
  max_players: number;
  total_confirmed: number;
  total_waitlisted: number;
  payment_breakdown: {
    pending: number;
    sent: number;
    confirmed: number;
  };
  payment: {
    amount_cents: number | null;
    recipient_name: string | null;
    recipient_zelle: string | null;
  };
  participants: Array<{
    id: string;
    user_id: string;
    name: string;
    venue_account_name: string | null;
    status: string;
    payment_status: 'pending' | 'sent' | 'confirmed';
    is_guest: false;
  }>;
  guests: Array<{
    id: string;
    host_user_id: string;
    name: string;
    venue_account_name: string;
    payment_status: 'pending' | 'sent' | 'confirmed';
    is_guest: true;
  }>;
};

export type SessionPaymentResponse = {
  payment_amount_cents: number;
  payment_recipient_name: string;
  payment_recipient_zelle: string;
  my_payment_status: 'pending' | 'sent' | 'confirmed';
};

export type NotificationItem = {
  id: string;
  type: string;
  title: string;
  body: string;
  action_url?: string | null;
  expires_at?: string | null;
  read_at?: string | null;
};
