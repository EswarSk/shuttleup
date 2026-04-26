'use client';

import { CirclePlus, Home, Search, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

const items = [
  { href: '/app', label: 'Home', icon: Home },
  { href: '/app/sessions', label: 'Discover', icon: Search },
  { href: '/app/create-session', label: 'Create', icon: CirclePlus },
  { href: '/app/profile', label: 'Profile', icon: UserRound },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 px-4 pb-[calc(env(safe-area-inset-bottom,0px)_+_1rem)] pt-2 lg:hidden">
      <div className="mx-auto max-w-md rounded-full bg-white/88 p-2 shadow-[0_20px_60px_-25px_rgba(15,23,42,0.35)] ring-1 ring-slate-200/80 backdrop-blur-xl">
        <ul className="grid grid-cols-4 gap-1">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 rounded-full px-3 py-3 text-xs font-medium transition',
                    isActive ? 'bg-emerald-500 text-white' : 'text-slate-500 hover:bg-slate-50 hover:text-slate-900',
                  )}
                >
                  <Icon className="size-4" />
                  <span>{item.label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </nav>
  );
}
