'use client'

import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { CourtFinder } from '@/components/court-finder'
import { SocialLinks } from '@/components/social-links'

export type PanelId = 'courts' | 'how' | 'leo' | 'faq' | 'support'

const EVENT = 'hs:panel'

export function openPanel(id: PanelId) {
  window.dispatchEvent(new CustomEvent<PanelId>(EVENT, { detail: id }))
}

export function PanelButton({ panel, className, children }: { panel: PanelId; className?: string; children: ReactNode }) {
  return (
    <button type="button" onClick={() => openPanel(panel)} className={className}>
      {children}
    </button>
  )
}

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
  { name: 'Legend Circuit', min: 90 },
  { name: 'Elite Run', min: 80 },
  { name: 'Gym Proven', min: 70 },
  { name: 'Street Certified', min: 60 },
  { name: 'Rising Hooper', min: 0 },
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
    a: 'San Diego, Broward, Miami, and New York right now, with more on the way. Open Find Courts to see every court we support.',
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

const PANELS: Record<PanelId, { eyebrow: string; title: string; wide?: boolean; body: () => ReactNode }> = {
  courts: {
    eyebrow: 'Court finder',
    title: "Where's the run?",
    wide: true,
    body: () => <CourtFinder />,
  },
  how: {
    eyebrow: 'How it works',
    title: 'Three steps',
    body: () => (
      <ol className="space-y-3">
        {STEPS.map((s) => (
          <li key={s.n} className="flex gap-5 rounded-2xl border border-line bg-cream p-5">
            <span className="font-display text-4xl leading-none text-brand">{s.n}</span>
            <div>
              <h3 className="text-lg font-bold">{s.title}</h3>
              <p className="mt-1 text-ink-soft">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
    ),
  },
  leo: {
    eyebrow: 'The LEO rank',
    title: 'Earned, not given',
    body: () => (
      <div className="space-y-8">
        <p className="text-ink-soft">
          LEO is your skill rating. It only moves on games both players confirm, and it is built from four things you control.
        </p>
        <p className="-mt-4 text-sm text-ink-soft">
          Everyone starts at 50. Until you have 3 confirmed games you show as <span className="font-semibold text-ink">Calibrating</span>.
        </p>
        <div className="grid gap-3 sm:grid-cols-2">
          {LEO_FACTORS.map((f) => (
            <div key={f.title} className="rounded-2xl border border-line bg-cream p-4">
              <h3 className="font-bold text-brand-ink">{f.title}</h3>
              <p className="mt-1 text-sm text-ink-soft">{f.body}</p>
            </div>
          ))}
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">Tier ladder</h3>
          <ol className="mt-3 space-y-2">
            {LEO_TIERS.map((t, i) => (
              <li
                key={t.name}
                className={`flex items-center justify-between rounded-2xl px-5 py-3.5 ${i === 0 ? 'bg-ink text-cream' : 'border border-line bg-cream'}`}
              >
                <span className="font-display text-xl uppercase tracking-wide">{t.name}</span>
                <span className={`text-sm font-semibold ${i === 0 ? 'text-brand' : 'text-ink-soft'}`}>
                  {t.min === 0 ? 'Start here' : `${t.min}+ LEO`}
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    ),
  },
  faq: {
    eyebrow: 'FAQ',
    title: 'Good questions',
    body: () => (
      <div className="space-y-3">
        {FAQ.map((item) => (
          <details key={item.q} className="group rounded-2xl border border-line bg-cream px-5 py-4">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-bold [&::-webkit-details-marker]:hidden">
              {item.q}
              <span
                className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-tint text-lg leading-none text-brand-ink transition group-open:rotate-45"
                aria-hidden="true"
              >
                +
              </span>
            </summary>
            <p className="mt-3 leading-7 text-ink-soft">{item.a}</p>
          </details>
        ))}
      </div>
    ),
  },
  support: {
    eyebrow: 'Support',
    title: "We've got your back",
    body: () => (
      <div className="space-y-6">
        <p className="text-ink-soft">Questions, feedback, or account help. We respond within 24 hours on weekdays.</p>
        <a
          href="mailto:hello@hoopstakes.com"
          className="group flex items-center justify-between gap-4 rounded-2xl bg-ink p-6 text-cream transition hover:-translate-y-0.5 hover:shadow-[0_10px_40px_rgba(255,107,53,0.3)]"
        >
          <span>
            <span className="block text-xs font-bold uppercase tracking-wide text-cream/60">Email us</span>
            <span className="mt-1 block break-all text-xl font-bold">hello@hoopstakes.com</span>
          </span>
          <span
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand text-white transition group-hover:translate-x-1"
            aria-hidden="true"
          >
            &rarr;
          </span>
        </a>
        <div>
          <p className="mb-3 text-center text-xs font-bold uppercase tracking-[0.2em] text-ink-soft">Or reach us on</p>
          <SocialLinks showHandles />
        </div>
      </div>
    ),
  },
}

function isPanelId(value: string): value is PanelId {
  return value in PANELS
}

export function PanelHost() {
  const [panel, setPanel] = useState<PanelId | null>(null)
  const closeRef = useRef<HTMLButtonElement>(null)

  const close = useCallback(() => {
    setPanel(null)
    if (window.location.hash) history.replaceState(null, '', window.location.pathname + window.location.search)
  }, [])

  useEffect(() => {
    const fromHash = () => {
      const id = window.location.hash.slice(1)
      if (isPanelId(id)) setPanel(id)
    }
    const onOpen = (e: Event) => setPanel((e as CustomEvent<PanelId>).detail)
    fromHash()
    window.addEventListener('hashchange', fromHash)
    window.addEventListener(EVENT, onOpen)
    return () => {
      window.removeEventListener('hashchange', fromHash)
      window.removeEventListener(EVENT, onOpen)
    }
  }, [])

  useEffect(() => {
    if (!panel) return
    const previous = document.activeElement as HTMLElement | null
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && close()
    document.body.style.overflow = 'hidden'
    window.addEventListener('keydown', onKey)
    closeRef.current?.focus()
    return () => {
      document.body.style.overflow = ''
      window.removeEventListener('keydown', onKey)
      previous?.focus()
    }
  }, [panel, close])

  if (!panel) return null
  const p = PANELS[panel]

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 animate-in fade-in bg-ink/60 backdrop-blur-sm" onClick={close} aria-hidden="true" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="panel-title"
        className={`relative flex max-h-[90vh] w-full flex-col overflow-hidden rounded-t-[2rem] border border-line bg-paper text-ink shadow-[0_30px_100px_rgba(26,22,18,0.35)] animate-in slide-in-from-bottom-8 fade-in duration-300 sm:rounded-[2rem] ${
          p.wide ? 'sm:max-w-5xl' : 'sm:max-w-2xl'
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-line px-6 pb-4 pt-6 sm:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-brand-ink">{p.eyebrow}</p>
            <h2 id="panel-title" className="mt-1 font-display text-4xl uppercase tracking-tight sm:text-5xl">
              {p.title}
            </h2>
          </div>
          <button
            ref={closeRef}
            type="button"
            onClick={close}
            aria-label="Close"
            className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-line bg-cream transition hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="overflow-y-auto px-6 py-6 sm:px-8">{p.body()}</div>
      </div>
    </div>
  )
}
