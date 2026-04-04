'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { CalendarDays, Home, UserRound } from 'lucide-react';

import { cn } from '@/lib/utils';

const items = [
  { href: '/app', label: 'Overview', icon: Home },
  { href: '/app/sessions', label: 'Sessions', icon: CalendarDays },
  { href: '/app/profile', label: 'Players', icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 border-t border-slate-200/80 bg-white/95 px-3 py-3 backdrop-blur lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-3 gap-2 rounded-3xl border border-slate-200 bg-slate-50/80 p-2 shadow-lg shadow-slate-200/60">
        {items.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;

          return (
            <li key={item.href}>
              <Link
                href={item.href}
                className={cn(
                  'flex flex-col items-center justify-center gap-1 rounded-2xl px-3 py-3 text-xs font-medium transition',
                  isActive ? 'bg-slate-950 text-white shadow-sm' : 'text-slate-500 hover:bg-white hover:text-slate-900',
                )}
              >
                <Icon className="size-4" />
                <span>{item.label}</span>
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
