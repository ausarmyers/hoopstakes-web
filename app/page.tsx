import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { SocialLinks } from '@/components/social-links'
import { CourtFinder } from '@/components/court-finder'

export const metadata: Metadata = {
  title: 'HoopStakes | Find runs. Climb the ranks.',
  description: 'HoopStakes helps you find pickup basketball, play fair 1v1 matchups, and track your LEO skill rank.',
}

const SHOWCASE = [
  {
    word: 'Play',
    src: '/showcase/play.jpg',
    alt: 'HoopStakes Nearby Courts screen showing live courts and players checked in',
    title: 'Find the run before you leave the house',
    body: 'See which courts are live near you, how many people are hooping, and who is looking for a game. Check in with one tap so other players know where the run is.',
    points: ['Live courts near you', 'Who is looking for a game', 'One-tap check-in'],
  },
  {
    word: 'Rank',
    src: '/showcase/rank.jpg',
    alt: 'HoopStakes Rankings screen showing the top players in San Diego',
    title: 'See who really runs your city',
    body: 'City leaderboards put the top hoopers on the podium. Every confirmed game moves your LEO rating, so your rank reflects how you actually play, not who you know.',
    points: ['City leaderboards', 'LEO skill rating', 'Opponent-confirmed results'],
  },
  {
    word: 'Own',
    src: '/showcase/own.jpg',
    alt: 'HoopStakes player profile showing LEO rating, record, and stats',
    title: 'Build a record that speaks for you',
    body: 'Your profile tracks wins, streaks, win rate, and average margin. Earn badges as you climb, follow other players, and let your game do the talking.',
    points: ['Full stat line', 'Badges as you climb', 'Follow other hoopers'],
  },
]

const STEPS = [
  { n: '01', title: 'Check in', body: 'Pull up to a court and check in so players nearby know you are there.' },
  { n: '02', title: 'Play', body: 'Run a fair 1v1 against someone at your level. Both players confirm the score.' },
  { n: '03', title: 'Climb', body: 'Your LEO rating updates after every confirmed game. Climb your city board.' },
]

const LEO_FACTORS = [
  { title: 'Win rate', body: 'How often you get the W across confirmed games.' },
  { title: 'Margin', body: 'How decisively you win. Capped so nobody runs up the score.' },
  { title: 'Streak', body: 'Consecutive wins push you up faster.' },
  { title: 'Activity', body: 'Staying on the court this week keeps your rank moving.' },
]

const LEO_TIERS = [
  { name: 'Rising Hooper', min: 0 },
  { name: 'Street Certified', min: 60 },
  { name: 'Gym Proven', min: 70 },
  { name: 'Elite Run', min: 80 },
  { name: 'Legend Circuit', min: 90 },
]

const FAQ = [
  {
    q: 'Is HoopStakes gambling?',
    a: 'No. HoopStakes is a skill-tracking and community app. It does not offer real-money wagering, cash prizes, or payouts of any kind.',
  },
  {
    q: 'How is my LEO rank calculated?',
    a: 'LEO looks at your win rate, average margin of victory, current win streak, and how active you have been this week. Only games confirmed by both players count.',
  },
  {
    q: 'What if someone reports the wrong score?',
    a: 'Every result has to be confirmed by your opponent. If something looks off, you can dispute the match in the app and it will be reviewed.',
  },
  {
    q: 'Which cities are live?',
    a: 'San Diego, Broward, Miami, and New York right now, with more on the way. Use the court finder above to see every court we support.',
  },
  {
    q: 'Does it cost anything?',
    a: 'HoopStakes is free to start. An optional monthly membership through Apple or Google unlocks premium features.',
  },
  {
    q: 'How do I get help with my account?',
    a: 'Email hello@hoopstakes.com and we will get back to you within 24 hours on weekdays.',
  },
]

function Dot() {
  return <span className="ml-1 inline-block h-[0.18em] w-[0.18em] translate-y-[-0.05em] bg-brand align-baseline" />
}

function Eyebrow({ children }: { children: React.ReactNode }) {
  return <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-ink">{children}</p>
}

function Check() {
  return (
    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-tint text-brand-ink">
      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
        <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
      </svg>
    </span>
  )
}

export default function HomePage() {
  return (
    <main className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,107,53,0.18),_transparent_55%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 md:grid-cols-2 md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-line bg-paper px-3 py-1 text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-green-600 opacity-60" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-green-700" />
              </span>
              Pickup basketball, ranked
            </p>
            <h1 className="mt-6 font-display text-6xl uppercase leading-[0.95] tracking-tight text-ink sm:text-7xl lg:text-8xl">
              Find runs<Dot />
              <br />
              <span className="text-brand">
                Climb the{' '}
                <span className="whitespace-nowrap">
                  ranks
                  <Dot />
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-ink-soft">
              The pickup basketball app for finding games, playing fair 1v1s, and proving where you stand in your city.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#courts"
                className="rounded-full bg-brand px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-brand-ink hover:shadow-[0_10px_40px_rgba(255,107,53,0.4)]"
              >
                Find a court
              </Link>
              <Link
                href="#app"
                className="rounded-full border border-ink/20 bg-paper px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-ink transition hover:border-ink hover:bg-ink hover:text-cream"
              >
                See the app
              </Link>
            </div>
            <dl className="mt-10 flex gap-8">
              {[
                ['4', 'Cities live'],
                ['1v1', 'Fair matchups'],
                ['100%', 'Confirmed results'],
              ].map(([value, label]) => (
                <div key={label}>
                  <dt className="sr-only">{label}</dt>
                  <dd className="font-display text-3xl text-ink">{value}</dd>
                  <dd className="text-xs font-semibold uppercase tracking-wide text-ink-soft">{label}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative mx-auto w-full max-w-sm md:max-w-md">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-brand/25 blur-3xl" />
            <Image
              src="/showcase/play.jpg"
              alt="HoopStakes app on a phone showing nearby courts"
              width={1080}
              height={1351}
              priority
              className="relative h-auto w-full rotate-2 rounded-[2rem] border border-line shadow-[0_30px_80px_rgba(122,92,46,0.25)]"
            />
          </div>
        </div>
      </section>

      {/* Strip */}
      <div className="bg-ink py-3">
        <p className="mx-auto max-w-6xl px-4 text-center font-display text-xl uppercase tracking-[0.25em] text-cream sm:text-2xl">
          Play <span className="text-brand">/</span> Rank <span className="text-brand">/</span> Own
        </p>
      </div>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <Eyebrow>How it works</Eyebrow>
        <h2 className="mt-2 font-display text-5xl uppercase tracking-tight sm:text-6xl">
          Three steps<Dot />
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl border border-line bg-paper p-6 transition hover:-translate-y-1 hover:border-brand/50 hover:shadow-[0_20px_50px_rgba(122,92,46,0.12)]">
              <p className="font-display text-5xl text-brand">{s.n}</p>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-ink-soft">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase */}
      <section id="app" className="scroll-mt-20 mx-auto max-w-6xl space-y-24 px-4 py-12">
        <div>
          <Eyebrow>The App</Eyebrow>
          <h2 className="mt-2 font-display text-5xl uppercase tracking-tight sm:text-6xl">
            Built for the court<Dot />
          </h2>
        </div>

        {SHOWCASE.map((item, i) => (
          <article key={item.word} className="grid items-center gap-10 md:grid-cols-2 md:gap-16">
            <div className={i % 2 === 1 ? 'md:order-2' : ''}>
              <Image
                src={item.src}
                alt={item.alt}
                width={1080}
                height={1351}
                sizes="(min-width: 768px) 45vw, 100vw"
                className="h-auto w-full rounded-[2rem] border border-line shadow-[0_30px_80px_rgba(122,92,46,0.2)]"
              />
            </div>
            <div>
              <p className="font-display text-7xl uppercase leading-none sm:text-8xl">
                {item.word}
                <Dot />
              </p>
              <h3 className="mt-6 text-2xl font-bold sm:text-3xl">{item.title}</h3>
              <p className="mt-4 text-lg leading-8 text-ink-soft">{item.body}</p>
              <ul className="mt-6 space-y-3">
                {item.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 font-medium">
                    <Check />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* Court finder */}
      <section id="courts" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-20">
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <Eyebrow>Court finder</Eyebrow>
            <h2 className="mt-2 font-display text-5xl uppercase tracking-tight sm:text-6xl">
              Where&apos;s the run<span className="text-brand">?</span>
            </h2>
          </div>
          <p className="max-w-sm text-ink-soft">Search supported courts, sort by distance, and get directions in one tap.</p>
        </div>
        <CourtFinder />
      </section>

      {/* LEO */}
      <section id="leo" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-12">
        <div className="relative overflow-hidden rounded-[2rem] bg-ink p-8 text-cream sm:p-12">
          <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-brand/25 blur-3xl" />
          <div className="relative grid gap-12 lg:grid-cols-2">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">The LEO rank</p>
              <h2 className="mt-2 font-display text-5xl uppercase tracking-tight sm:text-6xl">
                Earned, not given<Dot />
              </h2>
              <p className="mt-4 max-w-md text-cream/70">
                LEO is your skill rating. It only moves on games both players confirm, and it is built from four things you control.
              </p>
              <div className="mt-8 grid gap-3 sm:grid-cols-2">
                {LEO_FACTORS.map((f) => (
                  <div key={f.title} className="rounded-2xl border border-cream/10 bg-cream/5 p-4">
                    <h3 className="font-bold text-brand">{f.title}</h3>
                    <p className="mt-1 text-sm text-cream/70">{f.body}</p>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h3 className="text-sm font-bold uppercase tracking-[0.2em] text-cream/60">Tier ladder</h3>
              <ol className="mt-4 space-y-2">
                {[...LEO_TIERS].reverse().map((t, i) => (
                  <li
                    key={t.name}
                    className="flex items-center justify-between rounded-2xl border border-cream/10 px-5 py-4"
                    style={{ backgroundColor: `rgba(255,107,53,${0.32 - i * 0.07})` }}
                  >
                    <span className="font-display text-2xl uppercase tracking-wide">{t.name}</span>
                    <span className="text-sm font-semibold text-cream/80">{t.min === 0 ? 'Start here' : `${t.min}+ LEO`}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section id="faq" className="scroll-mt-20 mx-auto max-w-3xl px-4 py-20">
        <div className="text-center">
          <Eyebrow>FAQ</Eyebrow>
          <h2 className="mt-2 font-display text-5xl uppercase tracking-tight sm:text-6xl">
            Good questions<Dot />
          </h2>
        </div>
        <div className="mt-10 space-y-3">
          {FAQ.map((item) => (
            <details key={item.q} className="group rounded-2xl border border-line bg-paper px-6 py-5 open:shadow-[0_10px_30px_rgba(122,92,46,0.1)]">
              <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-bold [&::-webkit-details-marker]:hidden">
                {item.q}
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-tint text-xl leading-none text-brand-ink transition group-open:rotate-45" aria-hidden="true">
                  +
                </span>
              </summary>
              <p className="mt-3 leading-7 text-ink-soft">{item.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* Follow */}
      <section id="follow" className="scroll-mt-20 mx-auto max-w-6xl px-4 pb-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-brand to-brand-ink px-6 py-14 text-center text-white sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-[3px] border-white/20" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full border-[3px] border-white/15" />
          <h2 className="relative font-display text-5xl uppercase tracking-tight sm:text-6xl">Join the run</h2>
          <p className="relative mx-auto mt-3 max-w-md text-white/85">New features, top players, and court highlights. Follow along.</p>
          <div className="relative mt-8">
            <SocialLinks showHandles />
          </div>
        </div>
      </section>

      {/* Support */}
      <section id="support" className="scroll-mt-20 mx-auto max-w-6xl px-4 pb-20">
        <div className="grid gap-8 rounded-[2rem] border border-line bg-paper p-8 md:grid-cols-2 md:items-center md:p-12">
          <div>
            <Eyebrow>Support</Eyebrow>
            <h2 className="mt-2 font-display text-4xl uppercase tracking-tight sm:text-5xl">
              We&apos;ve got your back<Dot />
            </h2>
            <p className="mt-3 text-ink-soft">Questions, feedback, or account help. We respond within 24 hours on weekdays.</p>
          </div>
          <a
            href="mailto:hello@hoopstakes.com"
            className="group flex items-center justify-between gap-4 rounded-2xl bg-ink p-6 text-cream transition hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(255,107,53,0.3)]"
          >
            <span>
              <span className="block text-xs font-bold uppercase tracking-wide text-cream/60">Email us</span>
              <span className="mt-1 block break-all text-xl font-bold">hello@hoopstakes.com</span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition group-hover:translate-x-1" aria-hidden="true">
              &rarr;
            </span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-ink text-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-cream/60 sm:flex-row">
          <p className="font-display text-lg uppercase tracking-wide text-cream">
            HoopStakes<Dot />
          </p>
          <nav className="flex gap-6">
            <Link className="hover:text-brand" href="/privacy">Privacy Policy</Link>
            <Link className="hover:text-brand" href="/terms">Terms of Service</Link>
          </nav>
          <p>&copy; {new Date().getFullYear()} HoopStakes</p>
        </div>
      </footer>
    </main>
  )
}
