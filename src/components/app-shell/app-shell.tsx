import Link from 'next/link';

import { Bell, CalendarDays, ChevronRight, Home, LayoutGrid, Trophy, UserRound, Users } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

import { BottomNav } from './bottom-nav';

type AppShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

const desktopLinks = [
  { href: '/app', label: 'Overview', icon: Home },
  { href: '/app/sessions', label: 'Sessions', icon: CalendarDays },
  { href: '/app/profile', label: 'Players', icon: UserRound },
];

const highlights = [
  { label: 'Live rosters', value: '12 active players', icon: Users },
  { label: 'Upcoming sessions', value: '4 seeded events', icon: LayoutGrid },
  { label: 'Automation', value: 'Waitlist aware', icon: Trophy },
];

export function AppShell({ title, subtitle, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.16),_transparent_28%),linear-gradient(180deg,#f8fafc_0%,#eef6ff_100%)] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-[1600px] gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-80 shrink-0 lg:block">
          <Card className="sticky top-4 overflow-hidden border-slate-200/80 bg-slate-950 text-white">
            <CardContent className="space-y-8 p-6">
              <div>
                <Badge className="border-emerald-400/20 bg-emerald-400/10 text-emerald-100">ShuttleUp beta</Badge>
                <h1 className="mt-4 text-3xl font-semibold tracking-tight">Badminton operations cockpit</h1>
                <p className="mt-3 text-sm leading-6 text-slate-300">
                  Purpose-built scheduling, roster balancing, and waitlist handling for badminton communities.
                </p>
              </div>

              <nav className="space-y-2">
                {desktopLinks.map((link) => {
                  const Icon = link.icon;

                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center justify-between rounded-2xl border border-white/10 bg-white/5 px-4 py-3 text-sm font-medium text-slate-100 transition hover:bg-white/10"
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="size-4 text-emerald-300" />
                        {link.label}
                      </span>
                      <ChevronRight className="size-4 text-slate-500" />
                    </Link>
                  );
                })}
              </nav>

              <div className="grid gap-3">
                {highlights.map((item) => {
                  const Icon = item.icon;
                  return (
                    <div key={item.label} className="rounded-2xl border border-white/10 bg-white/5 p-4">
                      <div className="flex items-center gap-3">
                        <span className="rounded-xl bg-white/10 p-2">
                          <Icon className="size-4 text-emerald-300" />
                        </span>
                        <div>
                          <p className="text-xs uppercase tracking-[0.2em] text-slate-400">{item.label}</p>
                          <p className="mt-1 text-sm font-medium text-white">{item.value}</p>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6 pb-24 lg:pb-6">
          <Card className="overflow-hidden border-slate-200/80 bg-white/85">
            <CardContent className="p-0">
              <div className="flex flex-col gap-6 border-b border-slate-200/70 px-5 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8 lg:py-7">
                <div className="max-w-3xl">
                  <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">
                    <Bell className="size-3.5" />
                    Live local beta
                  </div>
                  <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
                  <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{subtitle}</p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3 lg:w-[420px]">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Today</p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">4 sessions</p>
                    <p className="mt-1 text-xs text-slate-500">2 full · 2 open</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Waitlist</p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">3 players</p>
                    <p className="mt-1 text-xs text-slate-500">Offer + auto modes</p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50/80 p-4">
                    <p className="text-xs uppercase tracking-[0.2em] text-slate-500">Readiness</p>
                    <p className="mt-2 text-lg font-semibold text-slate-950">Beta</p>
                    <p className="mt-1 text-xs text-slate-500">Local seeded flow</p>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <main className="flex-1">{children}</main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
