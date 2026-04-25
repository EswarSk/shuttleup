'use client';

import { CirclePlus, Home, Search, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { NotificationBell } from '@/components/NotificationBell';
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
  { href: '/app/create-session', label: 'Create', icon: CirclePlus },
  { href: '/app/profile', label: 'Profile', icon: UserRound },
];

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const pathname = usePathname();

  return (
    <div className="min-h-screen">
      <div className="mx-auto flex min-h-screen w-full max-w-7xl gap-10 px-4 py-5 sm:px-6 lg:px-8">
        <aside className="hidden w-72 shrink-0 xl:block">
          <div className="sticky top-6 space-y-7">
            <Link href="/app" className="block px-3 py-2">
              <Badge className="bg-white/82 text-slate-800 ring-slate-200/80">ShuttleUp</Badge>
              <h1 className="mt-5 text-[2rem] font-semibold tracking-tight text-slate-950">Play more. Coordinate less.</h1>
              <p className="mt-3 max-w-xs text-sm leading-7 text-slate-600">
                A premium badminton scheduling app built to feel social, fast, and frictionless.
              </p>
            </Link>

            <nav className="space-y-2">
              {desktopLinks.map((link) => {
                const Icon = link.icon;
                const isActive = pathname === link.href;
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    className={cn(
                      'group flex items-center gap-3 rounded-full px-4 py-3 text-sm font-medium transition',
                      isActive ? 'bg-slate-950 text-white shadow-[0_18px_40px_-22px_rgba(15,23,42,0.8)]' : 'text-slate-600 hover:bg-white/75 hover:text-slate-950',
                    )}
                  >
                    <span
                      className={cn(
                        'flex size-10 items-center justify-center rounded-full transition',
                        isActive ? 'bg-white/12 text-white' : 'bg-white/82 text-slate-700 shadow-sm ring-1 ring-slate-200/70 group-hover:text-slate-900',
                      )}
                    >
                      <Icon className="size-4" />
                    </span>
                    <span className={cn('transition', isActive ? 'text-white' : 'text-inherit')}>{link.label}</span>
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col gap-7 pb-24 lg:pb-10">
          <header className="px-1 pt-1 sm:px-2">
            <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
              <div className="max-w-3xl">
                <div className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">ShuttleUp</div>
                <h1 className="mt-3 text-[2.4rem] font-semibold leading-none tracking-[-0.04em] text-slate-950 sm:text-[3.4rem]">
                  {title}
                </h1>
                <p className="mt-4 max-w-2xl text-[15px] leading-7 text-slate-600 sm:text-base">{subtitle}</p>
              </div>
              <div className="flex items-center gap-3 self-start md:self-auto">
                <NotificationBell />
                <div className="rounded-full bg-white/80 px-3 py-2 text-xs font-medium text-slate-600 shadow-sm ring-1 ring-slate-200/70">
                  Demo build
                </div>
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
