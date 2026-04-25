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
  total_confirmed: number;
  total_waitlisted: number;
  payment_breakdown: {
    pending: number;
    sent: number;
    confirmed: number;
  };
  participants: Array<{
    id: string;
    name: string;
    venue_account_name: string | null;
    status: string;
    payment_status: 'pending' | 'sent' | 'confirmed';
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
