import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

const highlightCards = [
  {
    title: 'Find the right run',
    body: 'Browse open play and ladders without digging through message threads.',
    icon: CalendarDays,
  },
  {
    title: 'Know the venue',
    body: 'Timing, court, and location stay attached to every session.',
    icon: MapPin,
  },
  {
    title: 'See who’s in',
    body: 'Live lineup and waitlist state make joining feel immediate.',
    icon: Users,
  },
];

export default function AppHomePage() {
  return (
    <AppShell
      title="Find your next game"
      subtitle="A player-first ShuttleUp experience focused on discovering sessions, joining quickly, and seeing who’s already playing."
    >
      <section className="space-y-5">
        <section className="overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#111827_0%,#1f2937_45%,#0f766e_100%)] px-6 py-8 text-white shadow-[0_30px_90px_-40px_rgba(15,23,42,0.6)] sm:px-8 sm:py-10">
          <Badge className="bg-white/12 text-white ring-white/10">Mobile-first beta</Badge>
          <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
            Join sessions faster than a group chat can fall apart.
          </h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
            ShuttleUp should feel light, direct, and social — open the app, find a run, check the lineup, and RSVP in seconds.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Button asChild variant="secondary" size="lg">
              <Link href="/app/sessions">
                Browse sessions
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="bg-white/10 text-white ring-white/10 hover:bg-white/16">
              <Link href="/app/profile">View profile</Link>
            </Button>
          </div>
        </section>

        <section className="grid gap-4 md:grid-cols-3">
          {highlightCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.title} className="bg-white/72 ring-1 ring-slate-200/70">
                <CardContent className="p-5">
                  <span className="flex size-12 items-center justify-center rounded-full bg-emerald-50 text-emerald-600">
                    <Icon className="size-5" />
                  </span>
                  <h3 className="mt-4 text-lg font-semibold text-slate-950">{card.title}</h3>
                  <p className="mt-2 text-sm leading-7 text-slate-600">{card.body}</p>
                </CardContent>
              </Card>
            );
          })}
        </section>

        <section className="grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
          <Card className="bg-white/72 ring-1 ring-slate-200/70">
            <CardContent className="p-6">
              <p className="text-sm leading-7 text-slate-600">
                The core loop is simple: discover a session, open it, see whether it fits, and join without friction.
              </p>
            </CardContent>
          </Card>

          <Card className="bg-white/72 ring-1 ring-slate-200/70">
            <CardContent className="flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-medium text-slate-950">Best place to test next</p>
                <p className="mt-1 text-sm leading-6 text-slate-600">Open Discover and jump into a session detail screen.</p>
              </div>
              <Button asChild size="lg">
                <Link href="/app/sessions">Go to Discover</Link>
              </Button>
            </CardContent>
          </Card>
        </section>
      </section>
    </AppShell>
  );
}
