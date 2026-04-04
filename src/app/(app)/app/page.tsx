import Link from 'next/link';
import { ArrowRight, CalendarDays, LayoutGrid, Trophy, Users } from 'lucide-react';

import { AppShell } from '@/components/app-shell/app-shell';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

const metrics = [
  { label: 'Seeded sessions', value: '4', detail: 'Upcoming and ready to inspect', icon: CalendarDays },
  { label: 'Active players', value: '12', detail: 'Skill-tagged demo roster', icon: Users },
  { label: 'Automation modes', value: '2', detail: 'Auto-promote and offer-confirm', icon: Trophy },
];

const pillars = [
  {
    title: 'Operations-first scheduling',
    body: 'Run badminton sessions with visible capacity, venue detail, roster movement, and actionable player state.',
  },
  {
    title: 'Real waitlist behavior',
    body: 'Test auto-promotion and promotion-offer flows against realistic seeded sessions without needing external auth.',
  },
  {
    title: 'Responsive admin experience',
    body: 'Designed as a proper app shell on desktop and mobile instead of a placeholder list of cards.',
  },
];

export default function AppHomePage() {
  return (
    <AppShell
      title="Overview"
      subtitle="A more production-shaped ShuttleUp beta with dashboard framing, seeded league data, and responsive operator workflows."
    >
      <section className="grid gap-4 xl:grid-cols-[1.2fr_0.8fr]">
        <Card className="border-slate-200/80 bg-slate-950 text-white">
          <CardContent className="p-6 sm:p-8">
            <Badge className="border-emerald-400/20 bg-emerald-400/10 text-emerald-100">Local beta workspace</Badge>
            <h2 className="mt-4 max-w-2xl text-3xl font-semibold tracking-tight sm:text-4xl">
              Run badminton communities with clarity, not spreadsheets and chaos.
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-300 sm:text-base">
              ShuttleUp now has a dashboard-style shell, cleaner hierarchy, stronger mobile navigation, and richer
              session presentation to feel much closer to a real product surface.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Button asChild variant="secondary" size="lg">
                <Link href="/app/sessions">
                  Open sessions
                  <ArrowRight className="size-4" />
                </Link>
              </Button>
              <Button asChild variant="outline" size="lg" className="border-white/15 bg-white/5 text-white hover:bg-white/10">
                <Link href="/app/profile">Open player profiles</Link>
              </Button>
            </div>
          </CardContent>
        </Card>

        <div className="grid gap-4">
          {metrics.map((metric) => {
            const Icon = metric.icon;
            return (
              <Card key={metric.label} className="border-slate-200/80 bg-white/90">
                <CardContent className="flex items-center gap-4 p-5">
                  <span className="rounded-2xl bg-emerald-50 p-3 text-emerald-600">
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">{metric.label}</p>
                    <p className="mt-1 text-2xl font-semibold text-slate-950">{metric.value}</p>
                    <p className="mt-1 text-sm text-slate-600">{metric.detail}</p>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-3">
        {pillars.map((pillar) => (
          <Card key={pillar.title} className="border-slate-200/80 bg-white/90">
            <CardHeader>
              <CardTitle>{pillar.title}</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm leading-7 text-slate-600">{pillar.body}</p>
            </CardContent>
          </Card>
        ))}
      </section>

      <section className="mt-6 grid gap-4 lg:grid-cols-[1.1fr_0.9fr]">
        <Card className="border-slate-200/80 bg-white/90">
          <CardHeader>
            <CardTitle>What to inspect right now</CardTitle>
          </CardHeader>
          <CardContent className="grid gap-3">
            {[
              'Sessions list now has richer cards, progress bars, and venue/capacity framing.',
              'Session detail now reads like a proper operations panel with action cards and roster panels.',
              'Mobile bottom navigation has been rebuilt to feel app-like instead of placeholder-only.',
            ].map((item) => (
              <div key={item} className="rounded-2xl border border-slate-200 bg-slate-50/70 px-4 py-3 text-sm text-slate-700">
                {item}
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="border-slate-200/80 bg-white/90">
          <CardHeader>
            <CardTitle>Next UI pass</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 text-sm leading-7 text-slate-600">
            <p>After this shell upgrade, the next meaningful step is deeper visual polish for profile surfaces and richer interaction states.</p>
            <p>That means more data-dense session controls, stronger typography, and eventually proper auth-aware player dashboards.</p>
          </CardContent>
        </Card>
      </section>
    </AppShell>
  );
}
