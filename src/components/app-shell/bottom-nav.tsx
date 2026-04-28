'use client';

import { CirclePlus, Home, Search, UserRound } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';

import { cn } from '@/lib/utils';

const items = [
  { href: '/app', label: 'Home', icon: Home, exact: true },
  { href: '/app/sessions', label: 'Discover', icon: Search, exact: false },
  { href: '/app/create-session', label: 'New', icon: CirclePlus, exact: false },
  { href: '/app/profile', label: 'Profile', icon: UserRound, exact: false },
];

export function BottomNav() {
  const pathname = usePathname();

  return (
    <nav className="fixed inset-x-0 bottom-0 z-50 xl:hidden">
      <div className="border-t border-slate-200/70 bg-white/92 pb-[env(safe-area-inset-bottom,0px)] backdrop-blur-2xl">
        <ul className="mx-auto grid max-w-sm grid-cols-4">
          {items.map((item) => {
            const Icon = item.icon;
            const isActive = item.exact ? pathname === item.href : pathname.startsWith(item.href);
            const isCreate = item.href === '/app/create-session';

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    'flex flex-col items-center justify-center gap-1 py-2.5 text-[11px] font-medium transition-colors',
                    isActive ? 'text-emerald-600' : 'text-slate-400 hover:text-slate-600',
                  )}
                >
                  <div className={cn(
                    'flex h-8 w-14 items-center justify-center rounded-full transition-colors duration-200',
                    isActive && 'bg-emerald-50',
                  )}>
                    <Icon
                      className={cn(
                        'size-[22px]',
                        isCreate && isActive && 'drop-shadow-[0_2px_6px_rgba(16,185,129,0.5)]',
                      )}
                      strokeWidth={isActive ? 2.25 : 1.75}
                    />
                  </div>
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
