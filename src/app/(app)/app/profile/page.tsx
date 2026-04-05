import { Award, CalendarHeart, MapPin } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

const profileSections = [
  {
    title: 'Your game',
    body: 'Skill level and preferred session types should help match you into the right runs.',
    icon: Award,
  },
  {
    title: 'Your rhythm',
    body: 'Availability and attendance patterns should make joining feel almost automatic.',
    icon: CalendarHeart,
  },
  {
    title: 'Your places',
    body: 'Favorite venues and travel radius should shape what shows up first.',
    icon: MapPin,
  },
];

export default function ProfilePage() {
  return (
    <AppShell
      title="Your profile"
      subtitle="A player-facing profile that should eventually personalize session discovery and make joining easier."
    >
      <section className="space-y-5">
        <section className="rounded-[2.25rem] bg-white/74 px-6 py-7 shadow-[0_24px_70px_-38px_rgba(15,23,42,0.25)] ring-1 ring-slate-200/70 sm:px-8">
          <div className="flex items-start gap-4">
            <div className="flex size-16 items-center justify-center rounded-full bg-slate-950 text-xl font-semibold text-white">ED</div>
            <div>
              <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">Demo player</Badge>
              <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">Eswara Demo</h2>
              <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                This should feel personal, calm, and easy to scan — more like a messaging profile than a settings console.
              </p>
            </div>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {profileSections.map((section) => {
            const Icon = section.icon;
            return (
              <Card key={section.title} className="bg-white/72 ring-1 ring-slate-200/70">
                <CardContent className="p-5">
                  <span className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-slate-950">{section.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{section.body}</p>
                </CardContent>
              </Card>
            );
          })}
        </section>
      </section>
    </AppShell>
  );
}
