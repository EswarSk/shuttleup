import { UserRoundSearch } from 'lucide-react';

import { setDemoUserAction } from '@/app/(app)/app/sessions/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Select } from '@/components/ui/select';

export function DemoUserSwitcher({
  currentUserId,
  users,
}: {
  currentUserId: string;
  users: { id: string; fullName: string }[];
}) {
  return (
    <Card className="bg-white/82 ring-1 ring-slate-200/70">
      <CardContent className="p-5">
        <div className="flex items-center gap-3">
          <span className="flex size-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
            <UserRoundSearch className="size-5" />
          </span>
          <div>
            <h3 className="text-base font-semibold text-slate-950">Switch player</h3>
            <p className="text-sm text-slate-600">Preview how the session feels for different people.</p>
          </div>
        </div>

        <form action={setDemoUserAction} className="mt-4 flex flex-col gap-3 sm:flex-row">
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
      </CardContent>
    </Card>
  );
}
