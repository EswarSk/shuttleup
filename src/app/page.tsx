import { CheckCircle2, Clock3, ShieldCheck, Users, Zap } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <main className="min-h-screen text-slate-950">
      {/* Hero */}
      <section className="relative overflow-hidden bg-[linear-gradient(135deg,#0f172a_0%,#18181b_45%,#0f766e_100%)] px-6 py-20 text-white sm:px-10 sm:py-28">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(16,185,129,0.18),transparent_55%)] pointer-events-none" />
        <div className="relative mx-auto max-w-5xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/12 bg-white/8 px-4 py-1.5 text-sm font-medium text-emerald-300 backdrop-blur">
            <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live in Bay Area &middot; BGF Community
          </div>
          <h1 className="max-w-3xl text-[2.8rem] font-semibold leading-[1.02] tracking-[-0.04em] sm:text-[4.2rem]">
            Stop chasing players over WhatsApp.
          </h1>
          <p className="mt-6 max-w-xl text-[17px] leading-8 text-slate-300">
            ShuttleUp gives your badminton group a home — RSVP in one tap, waitlist that promotes automatically, and Zelle payment tracking without the chaos.
          </p>

          <div className="mt-10 flex flex-col gap-3 sm:flex-row">
            <Link
              href="/auth/sign-in"
              className="inline-flex items-center justify-center rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_18px_40px_-18px_rgba(16,185,129,0.9)] transition hover:bg-emerald-400"
            >
              Sign in to ShuttleUp
            </Link>
            <Link
              href="/app/sessions"
              className="inline-flex items-center justify-center rounded-full border border-white/15 bg-white/8 px-7 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:bg-white/15"
            >
              Browse sessions
            </Link>
          </div>

          <div className="mt-14 flex flex-wrap gap-6 text-sm text-slate-300">
            {[
              { icon: Users, label: '80+ players per session' },
              { icon: Zap, label: 'Instant RSVP & waitlist' },
              { icon: ShieldCheck, label: 'Payment tracking built-in' },
            ].map(({ icon: Icon, label }) => (
              <span key={label} className="inline-flex items-center gap-2">
                <Icon className="size-4 text-emerald-400" />
                {label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* Live session preview */}
      <section className="bg-slate-50 px-6 py-16 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <h2 className="text-center text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-500">How it works</h2>
          <p className="mt-3 text-center text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            One screen, every answer
          </p>

          {/* Mock session card */}
          <div className="mx-auto mt-10 max-w-lg overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#0f172a_0%,#18181b_40%,#0f766e_100%)] p-7 text-white shadow-[0_36px_120px_-54px_rgba(15,23,42,0.55)]">
            <div className="flex flex-wrap gap-2">
              <span className="rounded-full bg-white/12 px-3 py-1 text-xs font-medium ring-1 ring-white/10">Friday, May 2</span>
              <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-xs font-medium text-emerald-300 ring-1 ring-emerald-500/20">16 spots left</span>
            </div>
            <h3 className="mt-4 text-2xl font-semibold tracking-tight">BGF Friday</h3>
            <div className="mt-3 flex flex-wrap gap-4 text-sm text-slate-300">
              <span className="inline-flex items-center gap-1.5"><Clock3 className="size-3.5" /> 7:00 PM – 10:00 PM</span>
              <span className="inline-flex items-center gap-1.5"><Users className="size-3.5" /> 64 / 80 confirmed</span>
            </div>
            {/* Capacity bar */}
            <div className="mt-4">
              <div className="h-1.5 w-full rounded-full bg-white/10">
                <div className="h-1.5 w-[80%] rounded-full bg-emerald-400" />
              </div>
            </div>
            <div className="mt-6 flex -space-x-2">
              {['EV','RD','SM','TP','KM'].map((i, idx) => (
                <div
                  key={i}
                  className="flex size-9 items-center justify-center rounded-full border-2 border-white/20 bg-white/12 text-xs font-semibold text-white backdrop-blur"
                  style={{ zIndex: 5 - idx }}
                >
                  {i}
                </div>
              ))}
              <div className="flex size-9 items-center justify-center rounded-full border-2 border-white/20 bg-white/8 text-xs font-semibold text-slate-300">+59</div>
            </div>
            <div className="mt-6">
              <button className="inline-flex h-10 w-full items-center justify-center rounded-full bg-emerald-500 text-sm font-semibold text-white shadow-[0_12px_30px_-14px_rgba(16,185,129,0.9)]">
                Join session
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="bg-white px-6 py-16 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="grid gap-5 md:grid-cols-3">
            {[
              {
                icon: Zap,
                title: 'One-tap RSVP',
                description: 'Join or leave a session instantly. Auto-waitlist promotes you the moment a spot opens — no admin needed.',
                color: 'bg-amber-50 text-amber-600',
              },
              {
                icon: ShieldCheck,
                title: 'Payment handshake',
                description: 'Tell everyone who to Zelle and for how much. Players mark it sent, organizer confirms. No more chasing.',
                color: 'bg-emerald-50 text-emerald-600',
              },
              {
                icon: Users,
                title: 'Smart waitlist',
                description: 'Offer-and-confirm mode holds a seat for the next player for 30 minutes. Fairer than first-come, first-served.',
                color: 'bg-blue-50 text-blue-600',
              },
            ].map(({ icon: Icon, title, description, color }) => (
              <article key={title} className="rounded-[2rem] bg-slate-50 p-7 ring-1 ring-slate-200/70">
                <span className={`inline-flex size-10 items-center justify-center rounded-full ${color}`}>
                  <Icon className="size-5" />
                </span>
                <h3 className="mt-5 text-lg font-semibold text-slate-950">{title}</h3>
                <p className="mt-2 text-sm leading-7 text-slate-600">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Social proof / CTA */}
      <section className="bg-slate-50 px-6 py-16 sm:px-10">
        <div className="mx-auto max-w-5xl">
          <div className="overflow-hidden rounded-[2.25rem] bg-[linear-gradient(135deg,#0f172a_0%,#1e293b_100%)] px-8 py-12 text-white shadow-[0_36px_100px_-48px_rgba(15,23,42,0.5)] sm:px-12">
            <div className="grid gap-8 md:grid-cols-[1fr_auto]">
              <div>
                <div className="flex flex-wrap gap-5 text-slate-300">
                  {[
                    { value: '80+', label: 'players per session' },
                    { value: '12', label: 'on waitlist this Friday' },
                    { value: '$20', label: 'per player, tracked' },
                  ].map(({ value, label }) => (
                    <div key={label}>
                      <p className="text-3xl font-semibold tracking-tight text-white">{value}</p>
                      <p className="mt-1 text-sm text-slate-400">{label}</p>
                    </div>
                  ))}
                </div>
                <p className="mt-8 max-w-lg text-[15px] leading-7 text-slate-300">
                  BGF has been running Friday sessions at Synergy Sports Complex for years. Now the coordination lives here, not in a 200-message group chat.
                </p>
              </div>
              <div className="flex items-center">
                <Link
                  href="/auth/sign-in"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-500 px-7 py-3.5 text-sm font-semibold text-white shadow-[0_14px_32px_-16px_rgba(16,185,129,0.9)] transition hover:bg-emerald-400"
                >
                  <CheckCircle2 className="size-4" />
                  Get started
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
