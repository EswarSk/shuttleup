'use client';

import { ChevronLeft, ChevronRight, CirclePlus, Home, Search, Settings, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

import { NotificationBell } from '@/components/NotificationBell';
import { cn } from '@/lib/utils';

import { BottomNav } from './bottom-nav';

type AppShellProps = {
  title: string;
  subtitle?: string;
  children: React.ReactNode;
};

const navLinks = [
  { href: '/app', label: 'Home', icon: Home, exact: true },
  { href: '/app/sessions', label: 'Discover', icon: Search, exact: false },
  { href: '/app/profile', label: 'Profile', icon: UserRound, exact: false },
  { href: '/app/settings', label: 'Settings', icon: Settings, exact: false },
];

export function AppShell({ title, subtitle, children }: AppShellProps) {
  const pathname = usePathname();
  const [collapsed, setCollapsed] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem('sidebar-collapsed');
    if (saved === 'true') setCollapsed(true);
  }, []);

  const toggle = () => {
    const next = !collapsed;
    setCollapsed(next);
    localStorage.setItem('sidebar-collapsed', String(next));
  };

  return (
    <div className="flex min-h-screen bg-slate-50">

      {/* Desktop sidebar — dark */}
      <aside
        className={cn(
          'hidden xl:flex xl:shrink-0 xl:flex-col transition-[width] duration-200 ease-in-out',
          collapsed ? 'xl:w-[64px]' : 'xl:w-[220px]',
        )}
      >
        <div className={cn(
          'sticky top-0 flex h-screen flex-col bg-slate-950 py-4 transition-[padding] duration-200',
          collapsed ? 'items-center px-2' : 'px-3',
        )}>

          {/* Logo */}
          <Link
            href="/app"
            className={cn('flex items-center gap-2.5 pb-5', collapsed ? 'justify-center' : 'px-2')}
          >
            <div className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-emerald-500 text-[12px] font-black text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]">
              S
            </div>
            {!collapsed && (
              <span className="text-[14px] font-bold tracking-tight text-white">ShuttleUp</span>
            )}
          </Link>

          {/* New session CTA */}
          {collapsed ? (
            <Link
              href="/app/create-session"
              title="New session"
              className="mb-4 flex size-9 items-center justify-center rounded-xl bg-emerald-500 text-white transition hover:bg-emerald-400"
            >
              <CirclePlus className="size-4" />
            </Link>
          ) : (
            <Link
              href="/app/create-session"
              className="mb-4 flex items-center gap-2 rounded-xl bg-emerald-500 px-3 py-2 text-[13px] font-semibold text-white transition hover:bg-emerald-400 active:scale-[0.98]"
            >
              <CirclePlus className="size-4 shrink-0" />
              New session
            </Link>
          )}

          {/* Nav */}
          <nav className="flex-1 space-y-0.5">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = link.exact ? pathname === link.href : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  title={collapsed ? link.label : undefined}
                  className={cn(
                    'group flex items-center rounded-xl transition-colors',
                    collapsed ? 'justify-center p-2.5' : 'gap-2.5 px-2.5 py-2',
                    isActive
                      ? 'bg-emerald-500/20 text-white ring-1 ring-emerald-500/20'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white',
                  )}
                >
                  <Icon
                    className={cn(
                      'size-[18px] shrink-0 transition-colors',
                      isActive ? 'text-emerald-400' : 'text-slate-400 group-hover:text-white',
                    )}
                    strokeWidth={isActive ? 2.5 : 1.75}
                  />
                  {!collapsed && (
                    <span className={cn('text-[13px]', isActive ? 'font-semibold text-white' : 'text-slate-300')}>{link.label}</span>
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Collapse toggle */}
          <button
            type="button"
            onClick={toggle}
            title={collapsed ? 'Expand' : 'Collapse'}
            className={cn(
              'flex items-center rounded-xl p-2.5 text-slate-600 transition hover:bg-white/5 hover:text-slate-300',
              collapsed ? 'justify-center' : 'gap-2 px-2.5',
            )}
          >
            {collapsed ? (
              <ChevronRight className="size-4" />
            ) : (
              <>
                <ChevronLeft className="size-4" />
                <span className="text-[13px]">Collapse</span>
              </>
            )}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex min-w-0 flex-1 flex-col">

        {/* Mobile top bar */}
        <header className="sticky top-0 z-40 flex items-center justify-between gap-3 border-b border-slate-200/60 bg-white/80 px-4 py-3 backdrop-blur-xl xl:hidden">
          <Link href="/app" className="flex items-center gap-2">
            <div className="flex size-7 items-center justify-center rounded-lg bg-emerald-500 text-[11px] font-black text-white shadow-[0_0_10px_rgba(16,185,129,0.4)]">
              S
            </div>
            <span className="text-sm font-bold tracking-tight text-slate-950">ShuttleUp</span>
          </Link>
          <NotificationBell />
        </header>

        {/* Page content */}
        <div className="flex-1 px-4 pb-[calc(env(safe-area-inset-bottom,0px)+5rem)] pt-6 sm:px-6 xl:px-10 xl:pb-10 xl:pt-8">

          {/* Page header */}
          <div className="mb-6 flex items-start justify-between gap-4 xl:mb-8">
            <div className="min-w-0">
              <h1 className="text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl">
                {title}
              </h1>
              {subtitle && (
                <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
              )}
            </div>
            <div className="hidden shrink-0 xl:block">
              <NotificationBell />
            </div>
          </div>

          <main>{children}</main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
