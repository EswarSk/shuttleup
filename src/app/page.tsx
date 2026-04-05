const features = [
  {
    title: 'Fast RSVPs',
    description: 'Let players join or decline in a tap instead of drowning in chat threads.',
  },
  {
    title: 'Group coordination',
    description: 'Keep venues, recurring sessions, and player availability in one place.',
  },
  {
    title: 'Built for doubles',
    description: 'Design the flow around badminton sessions first, not generic event tooling.',
  },
];

export default function Home() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#f0fdf4,_#ffffff_45%)] text-slate-950">
      <section className="mx-auto flex min-h-screen max-w-6xl flex-col justify-center px-6 py-20 sm:px-10 lg:px-12">
        <div className="max-w-3xl">
          <div className="mb-6 inline-flex rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-sm font-medium text-emerald-700">
            ShuttleUp · Phase 0 foundation
          </div>
          <h1 className="text-4xl font-semibold tracking-tight text-slate-950 sm:text-6xl">
            Schedule badminton without the “who’s in?” chaos.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-8 text-slate-600 sm:text-xl">
            ShuttleUp is a scheduling platform for badminton groups — built to handle recurring sessions,
            fast RSVPs, and real coordination without making people live in group chat threads.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row">
            <a
              className="inline-flex items-center justify-center rounded-full bg-emerald-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-700"
              href="/auth/sign-up"
            >
              Create account
            </a>
            <a
              className="inline-flex items-center justify-center rounded-full border border-slate-200 bg-white px-6 py-3 text-sm font-semibold text-slate-900 transition hover:border-slate-300 hover:bg-slate-50"
              href="/auth/sign-in"
            >
              Sign in
            </a>
          </div>
        </div>

        <div className="mt-16 grid gap-6 md:grid-cols-3">
          {features.map((feature) => (
            <article key={feature.title} className="rounded-3xl border border-slate-200 bg-white/80 p-6 shadow-sm backdrop-blur">
              <h2 className="text-lg font-semibold text-slate-950">{feature.title}</h2>
              <p className="mt-3 text-sm leading-7 text-slate-600">{feature.description}</p>
            </article>
          ))}
        </div>

        <section id="status" className="mt-16 rounded-3xl border border-slate-200 bg-white p-8 shadow-sm">
          <h2 className="text-2xl font-semibold tracking-tight">Current status</h2>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-slate-600">
            The app foundation is being assembled now: scaffold, linting, typing, testing, and project
            documentation first. External services like Supabase, Vercel, Sentry, and DNS will be wired once
            credentials are available.
          </p>
        </section>

        <section id="roadmap" className="mt-10 rounded-3xl border border-slate-200 bg-slate-950 p-8 text-slate-50 shadow-sm">
          <h2 className="text-2xl font-semibold tracking-tight">Roadmap</h2>
          <ul className="mt-4 space-y-3 text-sm leading-7 text-slate-300">
            <li>• Phase 0: foundation, tooling, CI, deployment scaffolding, observability</li>
            <li>• Phase 1: auth, onboarding, profiles, groups, sessions, RSVP flow</li>
            <li>• Phase 2+: waitlist promotion, notifications, payments, growth loops</li>
          </ul>
        </section>
      </section>
    </main>
  );
}
