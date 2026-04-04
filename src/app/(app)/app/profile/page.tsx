import { AppShell } from '@/components/app-shell/app-shell';

export default function ProfilePage() {
  return (
    <AppShell
      title="Profile"
      subtitle="This local profile surface will become the place for player identity, skill level, and group preferences."
    >
      <section className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 shadow-sm">
        <h2 className="text-lg font-semibold">Profile workspace</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-slate-600">
          For now this is intentionally minimal. Later tasks will add mocked current-user context, switching between demo
          users, and profile-driven behavior.
        </p>
      </section>
    </AppShell>
  );
}
