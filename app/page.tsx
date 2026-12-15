import type { Metadata } from 'next'
import Link from 'next/link'
import Image from 'next/image'
import { SocialLinks } from '@/components/social-links'
import { PanelButton } from '@/components/info-panels'
import { ShowcaseCarousel } from '@/components/showcase-carousel'
import { LivePulse } from '@/components/live-pulse'

export const metadata: Metadata = {
  title: 'HoopStakes | Find runs. Climb the ranks.',
  description: 'HoopStakes helps you find pickup basketball, play fair 1v1 matchups, and track your LEO skill rank.',
}

const TRUST = ['4 cities live', 'Free to start', 'Opponent-confirmed scores']

function Dot() {
  return <span className="ml-1 inline-block h-[0.18em] w-[0.18em] translate-y-[-0.05em] bg-brand align-baseline" />
}

export default function HomePage() {
  return (
    <main className="overflow-x-hidden">
      {/* Hero */}
      <section className="relative">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_rgba(255,107,53,0.18),_transparent_55%)]" />
        <div className="relative mx-auto grid max-w-6xl items-center gap-8 px-4 pb-6 pt-10 md:grid-cols-2 md:gap-12 md:pb-20 md:pt-20">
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
              <PanelButton
                panel="courts"
                className="rounded-full bg-brand px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-brand-ink hover:shadow-[0_10px_40px_rgba(255,107,53,0.4)]"
              >
                Find a court
              </PanelButton>
              <PanelButton
                panel="how"
                className="rounded-full border border-ink/20 bg-paper px-7 py-3.5 text-sm font-bold uppercase tracking-wide text-ink transition hover:border-ink hover:bg-ink hover:text-cream"
              >
                How it works
              </PanelButton>
            </div>
            <ul className="mt-8 flex flex-wrap gap-x-5 gap-y-2 text-sm font-semibold text-ink-soft">
              {TRUST.map((t) => (
                <li key={t} className="flex items-center gap-2">
                  <span className="h-1.5 w-1.5 rounded-full bg-brand" />
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative mx-auto aspect-[4/3] w-full max-w-md">
            <div className="absolute inset-x-6 inset-y-10 rounded-[2.5rem] bg-brand/25 blur-3xl" />
            <Image
              src="/showcase/rank.jpg"
              alt=""
              width={1080}
              height={1351}
              sizes="220px"
              className="absolute left-0 top-10 w-[46%] -rotate-[8deg] rounded-[1.5rem] border border-line opacity-90 shadow-[0_20px_50px_rgba(122,92,46,0.25)]"
            />
            <Image
              src="/showcase/own.jpg"
              alt=""
              width={1080}
              height={1351}
              sizes="220px"
              className="absolute right-0 top-10 w-[46%] rotate-[8deg] rounded-[1.5rem] border border-line opacity-90 shadow-[0_20px_50px_rgba(122,92,46,0.25)]"
            />
            <Image
              src="/showcase/play.jpg"
              alt="HoopStakes app screens: nearby courts, city rankings, and player profile"
              width={1080}
              height={1351}
              priority
              sizes="280px"
              className="absolute left-1/2 top-0 w-[58%] -translate-x-1/2 rounded-[1.75rem] border border-line shadow-[0_30px_80px_rgba(122,92,46,0.35)]"
            />
          </div>
        </div>
      </section>

      {/* Strip */}
      <div className="bg-brand py-3">
        <p className="mx-auto max-w-6xl px-4 text-center font-display text-xl uppercase tracking-[0.25em] text-white sm:text-2xl">
          Play <span className="text-ink">/</span> Rank <span className="text-ink">/</span> Own
        </p>
      </div>

      {/* Live */}
      <section id="live" className="scroll-mt-20 mx-auto grid max-w-6xl items-center gap-8 px-4 pt-10 md:grid-cols-2 md:gap-12 md:pt-20">
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand">Live from the courts</p>
          <h2 className="mt-2 font-display text-4xl uppercase tracking-tight text-ink sm:text-6xl">
            Who&apos;s running it<Dot />
          </h2>
          <p className="mt-4 max-w-md text-lg text-ink-soft">
            Real rankings and real results, straight from the app. Pick a city and see who&apos;s on top.
          </p>
        </div>
        <LivePulse />
      </section>

      {/* Showcase */}
      <section id="app" className="scroll-mt-20 px-3 py-10 sm:px-4 md:py-20">
        <div className="relative mx-auto max-w-6xl overflow-hidden rounded-[2rem] bg-ink px-5 py-8 sm:rounded-[2.5rem] sm:px-12 sm:py-16">
          <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full border-[3px] border-cream/5" />
          <p className="relative text-xs font-bold uppercase tracking-[0.25em] text-brand">The App</p>
          <h2 className="relative mt-2 font-display text-4xl uppercase tracking-tight text-cream sm:text-6xl">
            Built for the court<Dot />
          </h2>
          <div className="relative mt-6 md:mt-12">
            <ShowcaseCarousel />
          </div>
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

      {/* Footer */}
      <footer className="bg-ink text-cream">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 px-4 py-8 text-sm text-cream/60 sm:flex-row">
          <p className="font-display text-lg uppercase tracking-wide text-cream">
            HoopStakes<Dot />
          </p>
          <nav className="flex flex-wrap justify-center gap-6">
            <PanelButton panel="faq" className="hover:text-brand">FAQ</PanelButton>
            <PanelButton panel="support" className="hover:text-brand">Support</PanelButton>
            <Link className="hover:text-brand" href="/privacy">Privacy</Link>
            <Link className="hover:text-brand" href="/terms">Terms</Link>
          </nav>
          <p>&copy; {new Date().getFullYear()} HoopStakes</p>
        </div>
      </footer>
    </main>
  )
}
