import { redirect } from 'next/navigation';

import { saveProfileAction } from './actions';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { getCurrentUser } from '@/lib/auth/session';
import { initializeLocalAppState } from '@/lib/dev/local-app-store';

const preferences = ['Weeknight doubles', 'Intermediate+', 'Indoor courts', 'Boston / Cambridge'];

export default async function ProfilePage() {
  initializeLocalAppState();
  const user = await getCurrentUser();

  if (!user) {
    redirect('/auth/sign-in');
  }

  const initials = user.fullName
    .split(' ')
    .map((part) => part[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <AppShell
      title="Profile"
      subtitle="Manage your identity locally now so it can later map cleanly to production infrastructure."
    >
      <section className="space-y-5">
        <section className="rounded-[2.5rem] bg-white/82 px-6 py-7 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.22)] sm:px-8">
          <div className="flex items-start gap-4">
            <div className="flex size-18 items-center justify-center rounded-full bg-slate-950 text-2xl font-semibold text-white">{initials}</div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">{user.fullName}</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                This local profile is now editable and ready to map to real persistence later.
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {preferences.map((item) => (
                  <Badge key={item} className="bg-emerald-50 text-emerald-700 ring-emerald-100">
                    {item}
                  </Badge>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="rounded-[2.2rem] bg-white/78 px-5 py-5 ring-1 ring-slate-200/70">
          <h3 className="text-lg font-semibold text-slate-950">Edit profile</h3>
          <form action={saveProfileAction} className="mt-5 grid gap-5 md:grid-cols-2">
            <div>
              <label className="block text-sm font-medium text-slate-700" htmlFor="fullName">
                Full name
              </label>
              <input id="fullName" name="fullName" defaultValue={user.fullName} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700" htmlFor="skillLevel">
                Skill level
              </label>
              <select id="skillLevel" name="skillLevel" defaultValue={user.skillLevel} className="mt-2 h-12 w-full rounded-full bg-slate-50 px-4 text-sm ring-1 ring-slate-200 outline-none">
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
                <option value="competitive">Competitive</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <button type="submit" className="inline-flex h-12 w-full items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-[0_18px_40px_-22px_rgba(16,185,129,0.85)] transition hover:bg-emerald-400">
                Save profile
              </button>
            </div>
          </form>
        </section>
      </section>
    </AppShell>
  );
}
