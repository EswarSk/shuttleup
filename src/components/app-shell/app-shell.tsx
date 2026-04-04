import Link from 'next/link';

import { ChevronRight, Home, Search, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { Card, CardContent } from '@/components/ui/card';

import { BottomNav } from './bottom-nav';

type AppShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

const desktopLinks = [
  { href: '/app', label: 'Home', icon: Home },
  { href: '/app/sessions', label: 'Discover', icon: Search },
  { href: '/app/profile', label: 'Profile', icon: UserRound },
];

export function AppShell({ title, subtitle, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,_rgba(16,185,129,0.14),_transparent_26%),linear-gradient(180deg,#f8fafc_0%,#eef4ff_100%)] text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl gap-6 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-72 shrink-0 lg:block">
          <Card className="sticky top-4 overflow-hidden border-slate-200/80 bg-white/90">
            <CardContent className="p-6">
              <Link href="/app" className="block">
                <Badge className="border-emerald-200 bg-emerald-50 text-emerald-700">ShuttleUp</Badge>
                <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">Play more. Coordinate less.</h1>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  A badminton scheduling app for discovering sessions, joining fast, and keeping group play effortless.
                </p>
              </Link>

              <nav className="mt-8 space-y-2">
                {desktopLinks.map((link) => {
                  const Icon = link.icon;
                  return (
                    <Link
                      key={link.href}
                      href={link.href}
                      className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:border-emerald-200 hover:bg-emerald-50/50 hover:text-slate-950"
                    >
                      <span className="flex items-center gap-3">
                        <span className="rounded-xl bg-slate-100 p-2 text-slate-700">
                          <Icon className="size-4" />
                        </span>
                        {link.label}
                      </span>
                      <ChevronRight className="size-4 text-slate-400" />
                    </Link>
                  );
                })}
              </nav>

              <div className="mt-8 rounded-3xl bg-slate-950 p-5 text-white">
                <p className="text-xs uppercase tracking-[0.2em] text-emerald-300">This week</p>
                <h2 className="mt-3 text-lg font-semibold">2 upcoming sessions</h2>
                <p className="mt-2 text-sm leading-6 text-slate-300">
                  Keep the experience focused on discovery, RSVP, and showing up ready to play.
                </p>
              </div>
            </CardContent>
          </Card>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6 pb-24 lg:pb-6">
          <header className="rounded-[2rem] border border-slate-200/80 bg-white/85 px-5 py-5 shadow-[0_20px_60px_-30px_rgba(15,23,42,0.22)] backdrop-blur sm:px-6 lg:px-8 lg:py-7">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">ShuttleUp app</div>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{subtitle}</p>
              </div>
              <div className="flex items-center gap-2 self-start rounded-full border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 sm:self-auto">
                <span className="size-2 rounded-full bg-emerald-500" />
                Local beta
              </div>
            </div>
          </header>

          <main className="flex-1">{children}</main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
