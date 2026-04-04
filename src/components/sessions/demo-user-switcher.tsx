import { setDemoUserAction } from '@/app/(app)/app/sessions/actions';

export function DemoUserSwitcher({
  currentUserId,
  users,
}: {
  currentUserId: string;
  users: { id: string; fullName: string }[];
}) {
  return (
    <form action={setDemoUserAction} className="rounded-3xl border border-slate-200 bg-white p-4 shadow-sm">
      <label className="block text-sm font-medium text-slate-700" htmlFor="demo-user-select">
        Demo as player
      </label>
      <div className="mt-3 flex gap-3">
        <select
          id="demo-user-select"
          name="userId"
          defaultValue={currentUserId}
          className="min-w-0 flex-1 rounded-2xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none ring-0 transition focus:border-emerald-500"
        >
          {users.map((user) => (
            <option key={user.id} value={user.id}>
              {user.fullName}
            </option>
          ))}
        </select>
        <button
          type="submit"
          className="rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white transition hover:bg-slate-700"
        >
          Switch
        </button>
      </div>
    </form>
  );
}
