import { CalendarDays, Clock3, Users } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Badge } from '@/components/ui/badge';
import { buildInternalApiUrl } from '@/lib/api/config';
import type { SessionPublicResponse } from '@/lib/api/types';
import { getCurrentUserId } from '@/lib/auth/session';

import { ShareButton } from './share-button';

async function fetchPublicSession(id: string): Promise<SessionPublicResponse | null> {
  try {
    const res = await fetch(buildInternalApiUrl(`/api/sessions/${id}/public`), {
      cache: 'no-store',
    });
    if (res.status === 404) return null;
    if (!res.ok) throw new Error('Failed to fetch session');
    return (await res.json()) as SessionPublicResponse;
  } catch {
    return null;
  }
}

function SpotsProgressBar({ spotsRemaining, total }: { spotsRemaining: number; total: number }) {
  const filled = Math.max(0, total - spotsRemaining);
  const pct = total > 0 ? Math.round((filled / total) * 100) : 0;
  const isFull = spotsRemaining === 0;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium text-slate-700">
          {isFull ? 'Session full' : `${spotsRemaining} spot${spotsRemaining !== 1 ? 's' : ''} remaining`}
        </span>
        <span className="text-slate-500">{filled}/{total} filled</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
        <div
          className={`h-full rounded-full transition-all duration-500 ${isFull ? 'bg-rose-500' : 'bg-emerald-500'}`}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}

export default async function PublicSessionPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const session = await fetchPublicSession(id);

  if (!session) {
    notFound();
  }

  const currentUserId = await getCurrentUserId();
  const isFull = session.spots_remaining === 0;
  // We don't have "already registered" data on the public endpoint — redirect to sign-in
  const signInRedirect = `/auth/sign-in?next=/sessions/${id}`;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 to-white">
      {/* Header */}
      <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/90 px-4 py-3 backdrop-blur-xl">
        <div className="mx-auto flex max-w-xl items-center justify-between gap-4">
          <Link href="/app" className="text-sm font-semibold text-slate-950">
            ShuttleUp
          </Link>
          <div className="flex items-center gap-2">
            <ShareButton />
            {currentUserId ? (
              <Link
                href="/app"
                className="rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Open app
              </Link>
            ) : (
              <Link
                href={signInRedirect}
                className="rounded-full bg-emerald-500 px-4 py-2 text-sm font-semibold text-white shadow-[0_10px_24px_-14px_rgba(16,185,129,0.85)] transition hover:bg-emerald-400"
              >
                Sign in
              </Link>
            )}
          </div>
        </div>
      </header>

      {/* Hero card */}
      <div className="mx-auto max-w-xl px-4 py-8">
        <div className="overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_40%,#0f766e_100%)] px-6 py-8 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.6)]">
          <div className="flex flex-wrap items-center gap-2">
            <Badge className="bg-white/12 text-white ring-white/10">Badminton</Badge>
            {isFull ? (
              <Badge className="bg-rose-400/20 text-rose-200 ring-rose-400/20">Full</Badge>
            ) : (
              <Badge className="bg-emerald-400/20 text-emerald-200 ring-emerald-400/20">
                {session.spots_remaining} spots left
              </Badge>
            )}
          </div>

          <h1 className="mt-5 text-[2rem] font-semibold leading-[1.05] tracking-[-0.04em] sm:text-[2.6rem]">
            {session.name}
          </h1>

          <div className="mt-5 flex flex-wrap gap-4 text-sm text-slate-300">
            <span className="inline-flex items-center gap-2">
              <CalendarDays className="size-4" />
              {session.date}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock3 className="size-4" />
              {session.time}
            </span>
            {session.waitlist_depth > 0 && (
              <span className="inline-flex items-center gap-2">
                <Users className="size-4" />
                {session.waitlist_depth} on waitlist
              </span>
            )}
          </div>
        </div>

        {/* Spots progress */}
        <div className="mt-5 rounded-[1.75rem] bg-white p-6 shadow-[0_20px_60px_-36px_rgba(15,23,42,0.22)] ring-1 ring-slate-200/70">
          <SpotsProgressBar
            spotsRemaining={session.spots_remaining}
            total={session.spots_remaining + (session.waitlist_depth > 0 ? 0 : 0)}
          />
        </div>

        {/* CTA */}
        <div className="mt-5 space-y-3">
          {currentUserId ? (
            <Link
              href={`/app/sessions`}
              className="flex w-full items-center justify-center rounded-full bg-slate-950 py-4 text-base font-semibold text-white shadow-[0_20px_50px_-24px_rgba(15,23,42,0.7)] transition hover:bg-slate-800"
            >
              View in app
            </Link>
          ) : (
            <Link
              href={signInRedirect}
              className={`flex w-full items-center justify-center rounded-full py-4 text-base font-semibold text-white shadow-[0_20px_50px_-24px_rgba(16,185,129,0.6)] transition ${isFull ? 'bg-amber-500 hover:bg-amber-400' : 'bg-emerald-500 hover:bg-emerald-400'}`}
            >
              {isFull ? 'Join Waitlist' : 'Register'}
            </Link>
          )}

          <p className="text-center text-xs text-slate-500">
            {currentUserId ? 'You are signed in.' : 'Sign in to register for this session.'}
          </p>
        </div>

        {/* Waitlist notice */}
        {isFull && session.waitlist_depth > 0 && (
          <div className="mt-4 rounded-[1.75rem] bg-amber-50 px-5 py-4 text-sm text-amber-800 ring-1 ring-amber-100">
            <span className="font-semibold">{session.waitlist_depth} people</span> are already on the waitlist.
            Join to be notified if a spot opens up.
          </div>
        )}
      </div>
    </div>
  );
}
