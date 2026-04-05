import Link from 'next/link';

import { Home, Search, UserRound } from 'lucide-react';

import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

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
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl gap-8 px-4 py-4 sm:px-6 lg:px-8">
        <aside className="hidden w-64 shrink-0 lg:block">
          <div className="sticky top-5 space-y-6">
            <Link href="/app" className="block px-3 py-2">
              <Badge className="bg-emerald-50 text-emerald-700 ring-emerald-100">ShuttleUp</Badge>
              <h1 className="mt-4 text-2xl font-semibold tracking-tight text-slate-950">Play more. Coordinate less.</h1>
              <p className="mt-3 text-sm leading-6 text-slate-600">
                Smooth badminton scheduling with the simplicity of a messaging app, not an admin panel.
              </p>
            </Link>

            <nav className="space-y-1.5">
              {desktopLinks.map((link) => {
                const Icon = link.icon;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-white/75 hover:text-slate-950"
                  >
                    <span className="flex size-10 items-center justify-center rounded-full bg-white/80 shadow-sm ring-1 ring-slate-200/70">
                      <Icon className="size-4" />
                    </span>
                    {link.label}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-6 pb-24 lg:pb-8">
          <header className="px-1 pt-2 sm:px-2">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-3xl">
                <div className="text-xs font-semibold uppercase tracking-[0.24em] text-emerald-600">ShuttleUp</div>
                <h1 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{title}</h1>
                <p className="mt-3 text-sm leading-7 text-slate-600 sm:text-base">{subtitle}</p>
              </div>
              <div className="self-start rounded-full bg-white/75 px-3 py-2 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200/70 sm:self-auto">
                local beta
              </div>
            </div>
          </header>

          <main className={cn('flex-1 px-0')}>{children}</main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
