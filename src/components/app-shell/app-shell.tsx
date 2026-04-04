import Link from 'next/link';

import { BottomNav } from './bottom-nav';

type AppShellProps = {
  title: string;
  subtitle: string;
  children: React.ReactNode;
};

const desktopLinks = [
  { href: '/app', label: 'Home' },
  { href: '/app/sessions', label: 'Sessions' },
  { href: '/app/profile', label: 'Profile' },
];

export function AppShell({ title, subtitle, children }: AppShellProps) {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-950">
      <div className="mx-auto flex min-h-screen w-full max-w-6xl flex-col md:flex-row">
        <aside className="hidden w-72 shrink-0 border-r border-slate-200 bg-white md:flex md:flex-col">
          <div className="border-b border-slate-200 px-6 py-6">
            <div className="text-sm font-semibold uppercase tracking-[0.2em] text-emerald-600">ShuttleUp</div>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-slate-950">{title}</h1>
            <p className="mt-2 text-sm leading-6 text-slate-600">{subtitle}</p>
          </div>
          <nav className="flex flex-1 flex-col gap-2 px-4 py-6">
            {desktopLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="rounded-2xl px-4 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-950"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </aside>

        <div className="flex flex-1 flex-col">
          <header className="border-b border-slate-200 bg-white px-5 py-5 md:hidden">
            <div className="text-xs font-semibold uppercase tracking-[0.2em] text-emerald-600">ShuttleUp</div>
            <h1 className="mt-2 text-2xl font-semibold tracking-tight">{title}</h1>
            <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600">{subtitle}</p>
          </header>

          <main className="flex-1 px-5 py-6 pb-24 md:px-8 md:py-8 md:pb-8">{children}</main>
        </div>
      </div>

      <BottomNav />
    </div>
  );
}
