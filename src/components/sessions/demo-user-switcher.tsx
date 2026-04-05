import { UserRoundSearch } from 'lucide-react';

import { setDemoUserAction } from '@/app/(app)/app/sessions/actions';
import { Button } from '@/components/ui/button';
import { Select } from '@/components/ui/select';

export function DemoUserSwitcher({
  currentUserId,
  users,
  sessionId,
}: {
  currentUserId: string;
  users: { id: string; fullName: string }[];
  sessionId: string;
}) {
  return (
    <section className="rounded-[2.2rem] bg-white/80 px-5 py-5 ring-1 ring-slate-200/70">
      <div className="flex items-center gap-3">
        <span className="flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
          <UserRoundSearch className="size-5" />
        </span>
        <div>
          <h3 className="text-base font-semibold text-slate-950">Switch player</h3>
          <p className="text-sm text-slate-600">Review the session from another player’s perspective.</p>
        </div>
      </div>

      <form action={setDemoUserAction} className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input type="hidden" name="sessionId" value={sessionId} />
        <Select id="demo-user-select" name="userId" defaultValue={currentUserId} className="flex-1 rounded-full bg-white/90">
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName}
            </option>
          ))}
        </Select>
        <Button type="submit" size="lg" className="sm:min-w-28">
          Switch
        </Button>
      </form>
    </section>
  );
}
