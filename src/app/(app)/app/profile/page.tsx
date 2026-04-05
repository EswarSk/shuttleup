import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';

const preferences = ['Weeknight doubles', 'Intermediate+', 'Indoor courts', 'Boston / Cambridge'];

export default function ProfilePage() {
  return (
    <AppShell
      title="Profile"
      subtitle="Your badminton identity, preferences, and session fit should live here."
    >
      <section className="space-y-5">
        <section className="rounded-[2.5rem] bg-white/82 px-6 py-7 ring-1 ring-slate-200/70 shadow-[0_20px_60px_-38px_rgba(15,23,42,0.22)] sm:px-8">
          <div className="flex items-start gap-4">
            <div className="flex size-18 items-center justify-center rounded-full bg-slate-950 text-2xl font-semibold text-white">ED</div>
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-slate-950">Eswara Demo</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                This should feel personal and simple — more like a profile in a social app than a settings panel.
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
          <h3 className="text-lg font-semibold text-slate-950">What belongs here next</h3>
          <p className="mt-3 text-sm leading-7 text-slate-600">
            Attendance history, usual venues, skill calibration, and a friendlier sense of who you are as a player.
          </p>
        </section>
      </section>
    </AppShell>
  );
}
