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
  };
};
