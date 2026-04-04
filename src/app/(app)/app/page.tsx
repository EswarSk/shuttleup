import Link from 'next/link';
import { ArrowRight, CalendarDays, MapPin, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const highlightCards = [
  {
    title: 'Find the right run',
    body: 'Browse open play, ladders, and recurring sessions without scrolling through group chat noise.',
    icon: CalendarDays,
  },
  {
    title: 'See where you’re playing',
    body: 'Venue details, timing, and session notes stay attached to the event so no one has to ask twice.',
    icon: MapPin,
  },
  {
    title: 'Know who’s in',
    body: 'Live roster state makes doubles planning easier before you even step onto court.',
    icon: Users,
  },
];

export default function AppHomePage() {
  return (
    <AppShell
      title="Find your next game"
      subtitle="A player-first ShuttleUp app experience focused on discovering sessions, joining quickly, and seeing who’s playing."
    >
      <section className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <Card className="overflow-hidden border-none bg-[linear-gradient(135deg,#111827_0%,#1f2937_45%,#0f766e_100%)] text-white">
          <CardContent className="p-6 sm:p-8">
            <Badge className="border-white/10 bg-white/10 text-white">Mobile-first beta</Badge>
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Join sessions faster than a group chat can fall apart.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-200 sm:text-base">
              ShuttleUp should feel like a real scheduling app: browse upcoming games, tap into a session, check the
              lineup, and RSVP without friction.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="secondary" size="lg">
                <Link href="/app/sessions">
                  Browse sessions
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-white/15 bg-white/5 text-white hover:bg-white/10">
                <Link href="/app/profile">View profile</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          <Card className="border-slate-200/80 bg-white/90">
            <CardHeader>
              <CardTitle>This week</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm text-slate-600">
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Upcoming</p>
                <p className="mt-2 text-2xl font-semibold text-slate-950">2 sessions</p>
                <p className="mt-1 leading-6">One casual weekday run and one competitive ladder are already seeded.</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Experience goal</p>
                <p className="mt-2 leading-6">Open the app, pick a run, and know instantly if you can get a spot.</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </section>

      <section className="mt-6 grid gap-4 md:grid-cols-3">
        {highlightCards.map((card) => {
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

      <section className="mt-6 grid gap-4 lg:grid-cols-[1fr_1fr]">
        <Card className="border-slate-200/80 bg-white/90">
          <CardHeader>
            <CardTitle>What this app should feel like</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-7 text-slate-600">
            <p>Fast, obvious, and mobile-friendly. No fake admin stats. No dashboard theater. Just useful session flows.</p>
            <p>The primary loop is discover → inspect → RSVP → show up.</p>
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90">
          <CardHeader>
            <CardTitle>Best next screen to test</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-7 text-slate-600">
            <p>Open Discover to browse upcoming sessions, then drill into a session detail page and try switching demo players.</p>
            <Button asChild size="lg" className="mt-2 w-full sm:w-auto">
              <Link href="/app/sessions">Go to Discover</Link>
            </Button>
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
