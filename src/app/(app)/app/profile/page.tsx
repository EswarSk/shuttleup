import { Award, CalendarHeart, MapPin } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const profileSections = [
  {
    title: 'Your game',
    body: 'Skill level, preferred session types, and playing style should help match you into the right runs.',
    icon: Award,
  },
  {
    title: 'Your rhythm',
    body: 'Recurring availability and attendance patterns should make joining sessions feel almost automatic.',
    icon: CalendarHeart,
  },
  {
    title: 'Your places',
    body: 'Favorite venues and travel radius should shape what sessions appear first.',
    icon: MapPin,
  },
];

export default function ProfilePage() {
  return (
    <AppShell
      title="Your profile"
      subtitle="A player-facing profile surface that should eventually personalize what sessions you see and how you join them."
    >
      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-slate-200/80 bg-white/90">
          <CardContent className="p-6 sm:p-8">
            <div className="flex items-start gap-4">
              <div className="flex size-16 items-center justify-center rounded-[1.5rem] bg-slate-950 text-xl font-semibold text-white">
                ED
              </div>
              <div>
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">Demo player</Badge>
                <h2 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">Eswara Demo</h2>
                <p className="mt-2 max-w-2xl text-sm leading-7 text-slate-600">
                  This area should become the personal layer of the app: preferences, skill level, reliability, and venue fit.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-slate-950 text-white">
          <CardHeader>
            <CardTitle className="text-white">What profile should unlock</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-7 text-slate-300">
            <p>Smarter session recommendations, cleaner team balance, and less manual coordination for organizers.</p>
            <p>Profiles should make the app feel personal, not generic.</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {profileSections.map((section) => {
          const Icon = section.icon;
          return (
            <Card key={section.title} className="border-slate-200/80 bg-white/90">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                    <Icon className="size-5" />
                  </span>
                  <CardTitle>{section.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-7 text-slate-600">{section.body}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </AppShell>
  );
}
