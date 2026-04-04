import { Award, MapPin, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const profileCards = [
  {
    title: 'Player identity',
    body: 'This surface will hold photo, name, preferred venues, and participation preferences once auth lands.',
    icon: Users,
  },
  {
    title: 'Skill and laddering',
    body: 'Track badminton skill tier, doubles balance preferences, and organizer-visible player fit for session seeding.',
    icon: Award,
  },
  {
    title: 'Venue footprint',
    body: 'Store common travel radius, home courts, and group affinity so session suggestions become much smarter.',
    icon: MapPin,
  },
];

export default function ProfilePage() {
  return (
    <AppShell
      title="Players"
      subtitle="A richer preview of the player-profile area, framed as a product surface instead of a blank placeholder."
    >
      <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-slate-200/80 bg-slate-950 text-white">
          <CardContent className="p-6 sm:p-8">
            <Badge className="border-emerald-400/20 bg-emerald-400/10 text-emerald-100">Profile roadmap</Badge>
            <h2 className="mt-4 text-3xl font-semibold tracking-tight">Player identity will become the backbone of scheduling quality.</h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300">
              Today this area is still early, but the UI is now structured to grow into skill calibration, attendance
              preferences, home venue context, and player-specific roster recommendations.
            </p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90">
          <CardHeader>
            <CardTitle>What comes next</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-7 text-slate-600">
            <p>Mocked player cards, preference tags, and attendance history should land here next.</p>
            <p>Then this becomes the right place for member reliability, cancellations, and group-fit insights.</p>
          </CardContent>
        </Card>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {profileCards.map((card) => {
          const Icon = card.icon;
          return (
            <Card key={card.title} className="border-slate-200/80 bg-white/90">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <span className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                    <Icon className="size-5" />
                  </span>
                  <CardTitle>{card.title}</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-sm leading-7 text-slate-600">{card.body}</p>
              </CardContent>
            </Card>
          );
        })}
      </section>
    </AppShell>
  );
}
