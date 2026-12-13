import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { SocialLinks } from '@/components/social-links'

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

function Dot() {
  return <span className="ml-1 inline-block h-[0.18em] w-[0.18em] translate-y-[-0.05em] bg-orange-500 align-baseline" />
}

export default function HomePage() {
  return (
    <main className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(249,115,22,0.25),_transparent_55%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-12 md:grid-cols-2 md:pt-20">
          <div>
            <p className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-semibold uppercase tracking-[0.2em] text-white/70">
              <span className="h-2 w-2 rounded-full bg-green-500" /> Pickup basketball, ranked
            </p>
            <h1 className="mt-6 font-display text-6xl uppercase leading-[0.95] tracking-tight sm:text-7xl lg:text-8xl">
              Find runs<Dot />
              <br />
              <span className="text-orange-500">
                Climb the{' '}
                <span className="whitespace-nowrap">
                  ranks
                  <Dot />
                </span>
              </span>
            </h1>
            <p className="mt-6 max-w-md text-lg text-white/70">
              The pickup basketball app for finding games, playing fair 1v1s, and proving where you stand in your city.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="#app"
                className="rounded-full bg-orange-500 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-orange-400 hover:shadow-[0_10px_40px_rgba(249,115,22,0.45)]"
              >
                See the app
              </Link>
              <Link
                href="#follow"
                className="rounded-full border border-white/20 px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition hover:border-white/50 hover:bg-white/5"
              >
                Follow us
              </Link>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-sm md:max-w-md">
            <div className="absolute -inset-6 rounded-[2.5rem] bg-orange-500/30 blur-3xl" />
            <Image
              src="/showcase/play.jpg"
              alt="HoopStakes app on a phone showing nearby courts"
              width={1080}
              height={1351}
              priority
              className="relative h-auto w-full rotate-2 rounded-[2rem] border border-white/10 shadow-2xl"
            />
          </div>
        </div>
      </section>

      {/* Marquee strip */}
      <div className="border-y border-white/10 bg-orange-500 py-3">
        <p className="mx-auto max-w-6xl px-4 text-center font-display text-xl uppercase tracking-[0.25em] text-black sm:text-2xl">
          Play <span className="text-white">/</span> Rank <span className="text-white">/</span> Own
        </p>
      </div>

      {/* How it works */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-500">How it works</p>
        <h2 className="mt-2 font-display text-5xl uppercase tracking-tight sm:text-6xl">
          Three steps<Dot />
        </h2>
        <div className="mt-10 grid gap-4 md:grid-cols-3">
          {STEPS.map((s) => (
            <div key={s.n} className="rounded-3xl border border-white/10 bg-white/[0.03] p-6 transition hover:border-orange-500/50 hover:bg-white/[0.05]">
              <p className="font-display text-5xl text-orange-500">{s.n}</p>
              <h3 className="mt-4 text-xl font-bold">{s.title}</h3>
              <p className="mt-2 text-white/60">{s.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Showcase */}
      <section id="app" className="scroll-mt-20 mx-auto max-w-6xl space-y-24 px-4 py-12">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-500">The App</p>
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
                className="h-auto w-full rounded-[2rem] border border-white/10 shadow-2xl"
              />
            </div>
            <div>
              <p className="font-display text-7xl uppercase leading-none sm:text-8xl">
                {item.word}
                <Dot />
              </p>
              <h3 className="mt-6 text-2xl font-bold sm:text-3xl">{item.title}</h3>
              <p className="mt-4 text-lg leading-8 text-white/65">{item.body}</p>
              <ul className="mt-6 space-y-3">
                {item.points.map((p) => (
                  <li key={p} className="flex items-center gap-3 text-white/85">
                    <span className="flex h-6 w-6 items-center justify-center rounded-full bg-orange-500/15 text-orange-500">
                      <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                        <path fillRule="evenodd" d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z" clipRule="evenodd" />
                      </svg>
                    </span>
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          </article>
        ))}
      </section>

      {/* Follow */}
      <section id="follow" className="scroll-mt-20 mx-auto max-w-6xl px-4 py-20">
        <div className="relative overflow-hidden rounded-[2rem] bg-gradient-to-br from-orange-500 to-orange-700 px-6 py-14 text-center sm:px-12">
          <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full border-[3px] border-white/20" />
          <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full border-[3px] border-white/15" />
          <h2 className="relative font-display text-5xl uppercase tracking-tight sm:text-6xl">Join the run</h2>
          <p className="relative mx-auto mt-3 max-w-md text-white/85">
            New features, top players, and court highlights. Follow along.
          </p>
          <div className="relative mt-8">
            <SocialLinks showHandles />
          </div>
        </div>
      </section>

      {/* Support */}
      <section id="support" className="scroll-mt-20 mx-auto max-w-6xl px-4 pb-20">
        <div className="grid gap-8 rounded-[2rem] border border-white/10 bg-white/[0.03] p-8 md:grid-cols-2 md:items-center md:p-12">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-orange-500">Support</p>
            <h2 className="mt-2 font-display text-4xl uppercase tracking-tight sm:text-5xl">
              We&apos;ve got your back<Dot />
            </h2>
            <p className="mt-3 text-white/60">Questions, feedback, or account help. We respond within 24 hours on weekdays.</p>
          </div>
          <a
            href="mailto:hello@hoopstakes.com"
            className="group flex items-center justify-between gap-4 rounded-2xl bg-white p-6 text-slate-900 transition hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(249,115,22,0.3)]"
          >
            <span>
              <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500">Email us</span>
              <span className="mt-1 block break-all text-xl font-bold">hello@hoopstakes.com</span>
            </span>
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white transition group-hover:translate-x-1" aria-hidden="true">
              &rarr;
            </span>
          </a>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-white/50 sm:flex-row">
          <p className="font-display text-lg uppercase tracking-wide text-white">
            HoopStakes<Dot />
          </p>
          <nav className="flex gap-6">
            <Link className="hover:text-orange-500" href="/privacy">Privacy Policy</Link>
            <Link className="hover:text-orange-500" href="/terms">Terms of Service</Link>
          </nav>
          <p>&copy; {new Date().getFullYear()} HoopStakes</p>
        </div>
      </footer>
    </main>
  )
}
