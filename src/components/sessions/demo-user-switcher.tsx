import { UserRoundSearch } from 'lucide-react';

import { setDemoUserAction } from '@/app/(app)/app/sessions/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select } from '@/components/ui/select';

export function DemoUserSwitcher({
  currentUserId,
  users,
}: {
  currentUserId: string;
  users: { id: string; fullName: string }[];
}) {
  return (
    <Card className="border-slate-200/80 bg-white/95">
      <CardHeader className="pb-4">
        <div className="flex items-center gap-3">
          <span className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
            <UserRoundSearch className="size-5" />
          </span>
          <div>
            <CardTitle>Try the app as another player</CardTitle>
            <p className="mt-1 text-sm text-slate-600">Switch profiles to test RSVP and waitlist behavior.</p>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form action={setDemoUserAction} className="flex flex-col gap-3 sm:flex-row">
          <Select id="demo-user-select" name="userId" defaultValue={currentUserId} className="flex-1">
            {users.map((user) => (
              <option key={user.id} value={user.id}>
                {user.fullName}
              </option>
            ))}
          </Select>
          <Button type="submit" size="lg" className="sm:min-w-32">
            Switch
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
