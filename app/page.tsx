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
  },
  {
    word: 'Rank',
    src: '/showcase/rank.jpg',
    alt: 'HoopStakes Rankings screen showing the top players in San Diego',
    title: 'See who really runs your city',
    body: 'City leaderboards put the top hoopers on the podium. Every confirmed game moves your LEO rating, so your rank reflects how you actually play, not who you know.',
  },
  {
    word: 'Own',
    src: '/showcase/own.jpg',
    alt: 'HoopStakes player profile showing LEO rating, record, and stats',
    title: 'Build a record that speaks for you',
    body: 'Your profile tracks wins, streaks, win rate, and average margin. Earn badges as you climb, follow other players, and let your game do the talking.',
  },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff7ed,_#ffffff_45%,_#f8fafc_100%)] px-4 py-10 text-slate-900 sm:py-16">
      <div className="mx-auto max-w-5xl space-y-6">
        <section className="rounded-3xl border border-orange-100 bg-white/90 p-6 text-center shadow-[0_20px_80px_rgba(15,23,42,0.08)] backdrop-blur sm:p-10">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">HoopStakes</p>
          <h1 className="mt-3 text-4xl font-black tracking-tight text-slate-950 sm:text-6xl">
            Find runs.
            <br />
            <span className="text-orange-500">Climb the ranks.</span>
          </h1>
          <p className="mx-auto mt-4 max-w-xl text-slate-600">
            The pickup basketball app for finding games, playing fair 1v1s, and tracking your skill rank.
          </p>
          <Link
            href="#app"
            className="mt-6 inline-flex rounded-full bg-slate-900 px-6 py-3 text-sm font-bold text-white transition hover:bg-orange-500"
          >
            See the app
          </Link>
        </section>

        <section id="app" className="scroll-mt-20 rounded-3xl border border-orange-100 bg-white/90 p-6 shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur sm:p-10">
          <div className="text-center">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">The App</p>
            <h2 className="mt-2 text-3xl font-black tracking-tight text-slate-950 sm:text-4xl">Play. Rank. Own.</h2>
            <p className="mx-auto mt-3 max-w-xl text-slate-600">
              Everything you need to get on the court, prove yourself, and keep score.
            </p>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {SHOWCASE.map((item) => (
              <article key={item.word} className="overflow-hidden rounded-2xl border border-orange-100 bg-white shadow-sm">
                <Image
                  src={item.src}
                  alt={item.alt}
                  width={1080}
                  height={1351}
                  sizes="(min-width: 768px) 30vw, 100vw"
                  className="h-auto w-full"
                />
                <div className="p-5">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-orange-500">{item.word}</p>
                  <h3 className="mt-1 text-lg font-black leading-snug text-slate-950">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-slate-600">{item.body}</p>
                </div>
              </article>
            ))}
          </div>
        </section>

        <section id="follow" className="scroll-mt-20 rounded-3xl border border-orange-100 bg-white/90 p-6 text-center shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur sm:p-10">
          <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Follow Us</h2>
          <p className="mx-auto mt-2 max-w-md text-slate-600">New features, top players, and court highlights.</p>
          <div className="mt-5">
            <SocialLinks showHandles />
          </div>
        </section>

        <section id="support" className="scroll-mt-20 rounded-3xl border border-orange-100 bg-white/90 p-6 text-center shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur sm:p-10">
          <h2 className="text-2xl font-black tracking-tight text-slate-950 sm:text-3xl">Support</h2>
          <p className="mt-2 text-slate-600">Need help? We&apos;ve got your back.</p>

          <div className="mt-6 rounded-2xl bg-slate-50 p-6">
            <p className="text-sm font-semibold uppercase tracking-wide text-slate-500">Fastest Response</p>
            <a className="mt-2 block break-all text-xl font-bold text-orange-600 underline decoration-orange-300 underline-offset-4" href="mailto:hello@hoopstakes.com">
              hello@hoopstakes.com
            </a>
            <p className="mt-2 text-sm text-slate-500">We respond within 24 hours on weekdays.</p>
          </div>
        </section>

        <footer className="flex flex-col items-center gap-3 pt-2 text-sm text-slate-500">
          <nav className="flex gap-6">
            <Link className="font-semibold hover:text-orange-600" href="/privacy">Privacy Policy</Link>
            <Link className="font-semibold hover:text-orange-600" href="/terms">Terms of Service</Link>
          </nav>
          <p>&copy; {new Date().getFullYear()} HoopStakes</p>
        </footer>
      </div>
    </main>
  )
}
