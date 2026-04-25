import { AppShell } from '@/components/app-shell/app-shell';
import { SessionListSkeleton } from '@/components/sessions/session-list-skeleton';

export default function SessionsLoading() {
  return (
    <AppShell title="Discover" subtitle="Find your next game.">
      <SessionListSkeleton />
    </AppShell>
  );
}
