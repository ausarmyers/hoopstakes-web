import type { Metadata } from 'next'
import Link from 'next/link'
import { SocialLinks } from '@/components/social-links'

export const metadata: Metadata = {
  title: 'HoopStakes | Find runs. Climb the ranks.',
  description: 'HoopStakes helps you find pickup basketball, play fair 1v1 matchups, and track your LEO skill rank.',
}

const FEATURES = [
  { title: 'Find a run', body: 'See which gyms and courts are active right now.' },
  { title: 'Fair 1v1s', body: 'Get matched with players at your skill level.' },
  { title: 'LEO rank', body: 'Track your rating and earn badges as you climb.' },
]

export default function HomePage() {
  return (
    <main className="min-h-screen bg-[radial-gradient(circle_at_top,_#fff7ed,_#ffffff_45%,_#f8fafc_100%)] px-4 py-10 text-slate-900 sm:py-16">
      <div className="mx-auto max-w-3xl space-y-6">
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

          <div className="mt-8 grid gap-3 text-left sm:grid-cols-3">
            {FEATURES.map((f) => (
              <div key={f.title} className="rounded-2xl border border-orange-100 bg-orange-50/40 p-4">
                <p className="font-bold text-slate-900">{f.title}</p>
                <p className="mt-1 text-sm text-slate-600">{f.body}</p>
              </div>
            ))}
          </div>

          <div className="mt-8">
            <p className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500">Follow Us</p>
            <SocialLinks showHandles />
          </div>
        </section>

        <section className="rounded-3xl border border-orange-100 bg-white/90 p-6 text-center shadow-[0_20px_80px_rgba(15,23,42,0.06)] backdrop-blur sm:p-10">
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
