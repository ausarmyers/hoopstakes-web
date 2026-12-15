'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { onSnapshot } from 'firebase/firestore'
import { ExternalLink, Info, Zap } from 'lucide-react'
import { auth } from '@/lib/firebase'
import { openPanel } from '@/components/info-panels'
import { CITIES, COURTS, MATCH_CITIES, boardQuery, boardRows, fetchPulse, fetchRecentRuns, type BoardRow, type RecentRun } from '@/lib/play'

const COURTS_OPEN = COURTS.filter((c) => MATCH_CITIES.includes(c.city)).length
const AVATARS = [
  'from-brand to-brand-ink',
  'from-lime-300 to-emerald-500',
  'from-fuchsia-400 to-purple-600',
  'from-sky-400 to-indigo-500',
  'from-amber-300 to-brand',
  'from-rose-400 to-brand-ink',
]
const PLACE_COLORS = ['text-amber-600', 'text-stone-400', 'text-orange-700']

function hash(s: string) {
  let h = 0
  for (const ch of s) h = (h * 31 + ch.charCodeAt(0)) | 0
  return Math.abs(h)
}

function initials(name: string) {
  const parts = name.replace(/^@/, '').split(/[\s_]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '?') + (parts[1]?.[0] ?? parts[0]?.[1] ?? '')).toUpperCase()
}

export function LivePulse() {
  const [session, setSession] = useState(false)
  const [city, setCity] = useState<string>(CITIES[0])
  const [rows, setRows] = useState<BoardRow[] | null>(null)
  const [pulse, setPulse] = useState<{ today: number; confirmed: number } | null>(null)
  const [runs, setRuns] = useState<RecentRun[] | null>(null)
  const [failed, setFailed] = useState(false)

  // Reads need a session; visitors browse anonymously, same as /play and the app's first launch.
  useEffect(
    () =>
      onAuthStateChanged(auth, (u) => {
        if (u) return setSession(true)
        setSession(false)
        signInAnonymously(auth).catch(() => setFailed(true))
      }),
    [],
  )

  useEffect(() => {
    if (!session) return
    fetchPulse().then(setPulse, () => setFailed(true))
    const loadRuns = () => fetchRecentRuns(5).then(setRuns, () => setRuns((prev) => prev ?? []))
    loadRuns()
    const id = setInterval(() => {
      if (document.visibilityState !== 'visible') return
      loadRuns()
      fetchPulse().then(setPulse, () => {})
    }, 120_000)
    return () => clearInterval(id)
  }, [session])

  useEffect(() => {
    if (!session) return
    setRows(null)
    return onSnapshot(
      boardQuery(city, 3),
      (snap) => setRows(boardRows(snap.docs)),
      () => setFailed(true),
    )
  }, [session, city])

  const stats = [
    { label: 'Logged today', value: pulse?.today, color: 'text-emerald-600', tile: 'bg-emerald-50 border-emerald-200/70' },
    { label: 'Confirmed', value: pulse?.confirmed, color: 'text-brand', tile: 'bg-brand-tint border-brand/20' },
    { label: 'Courts open', value: COURTS_OPEN, color: 'text-sky-600', tile: 'bg-sky-50 border-sky-200/70' },
  ]

  return (
    <div className="mx-auto w-full max-w-md space-y-3 rounded-[2rem] border border-line bg-paper p-3 text-ink shadow-[0_30px_80px_rgba(122,92,46,0.22)] sm:p-4">
      <dl className="grid grid-cols-3 gap-2">
        {stats.map((s) => (
          <div key={s.label} className={`rounded-2xl border px-2 py-4 text-center ${s.tile}`}>
            <dd className={`font-display text-4xl leading-none ${s.color}`}>{s.value ?? '–'}</dd>
            <dt className="mt-2 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-ink-soft">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="overflow-hidden rounded-2xl border border-line bg-cream/60">
        <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3">
          <div className="flex min-w-0 items-center gap-1.5">
            <p className="truncate font-display text-lg uppercase tracking-[0.12em] text-ink">Top LEO · {city}</p>
            <button
              type="button"
              onClick={() => openPanel('leo')}
              aria-label="What is LEO?"
              title="What is LEO?"
              className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-ink-soft transition hover:bg-brand-tint hover:text-brand-ink"
            >
              <Info className="h-4 w-4" aria-hidden />
            </button>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-brand">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
            Live
          </span>
        </div>
        <div
          className="flex gap-2 overflow-x-auto pb-1 pl-4 pr-8 pt-3 [scrollbar-width:none] [mask-image:linear-gradient(to_right,black_calc(100%-2rem),transparent)] [&::-webkit-scrollbar]:hidden"
          role="tablist"
          aria-label="City"
        >
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={city === c}
              onClick={() => setCity(c)}
              className={`shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold transition ${
                city === c ? 'border-ink bg-ink text-cream' : 'border-line bg-paper text-ink-soft hover:border-ink/30 hover:text-ink'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <ol className="mt-2">
          {failed ? (
            <li className="px-4 py-6 text-center text-sm text-ink-soft">Live rankings are unavailable right now.</li>
          ) : rows === null ? (
            [0, 1, 2].map((i) => <li key={i} className="mx-4 my-3 h-12 animate-pulse rounded-xl bg-line/60" />)
          ) : rows.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-ink-soft">No ranked players in {city} yet. Be the first.</li>
          ) : (
            rows.map((r) => {
              const place = rows.filter((o) => o.score > r.score).length
              const tied = rows.some((o) => o.uid !== r.uid && o.score === r.score)
              const name = r.username ? `@${r.username}` : r.displayName
              return (
                <li key={r.uid} className="border-t border-line/70 first:border-t-0">
                  <Link href="/play#rankings" className="flex items-center gap-3 px-4 py-3 transition hover:bg-brand-tint/50">
                    <span className={`w-7 font-display text-2xl ${PLACE_COLORS[place] ?? 'text-ink-soft'}`}>
                      {tied ? 'T' : ''}
                      {place + 1}
                    </span>
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-display text-base text-ink ring-2 ring-paper ${AVATARS[hash(r.uid) % AVATARS.length]}`}
                      aria-hidden
                    >
                      {initials(r.displayName || r.username)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-base font-semibold">{name}</span>
                    <span className="text-right">
                      <span className="block font-display text-2xl leading-none text-brand">{r.score}</span>
                      {r.calibrating && <span className="text-[0.6rem] font-bold uppercase tracking-wider text-ink-soft/80">Calibrating</span>}
                    </span>
                  </Link>
                </li>
              )
            })
          )}
        </ol>
      </div>

      <div className="overflow-hidden rounded-2xl bg-ink py-3 text-sm">
        {runs && runs.length > 0 ? (
          <div className="flex w-max animate-[hs-marquee_40s_linear_infinite] gap-10 whitespace-nowrap hover:[animation-play-state:paused] motion-reduce:animate-none">
            {[...runs, ...runs].map((r, i) => (
              <span key={`${r.id}-${i}`} aria-hidden={i >= runs.length} className="text-cream/50">
                <span className="font-bold text-cream/90">{r.winner}</span> ran{' '}
                <span className="font-semibold italic text-brand">{r.winnerScore} pts</span>
                {r.court && ` at ${r.court}`}
              </span>
            ))}
          </div>
        ) : (
          <p className="px-4 text-center text-cream/50">{runs ? 'No confirmed runs yet. Log the first one.' : 'Loading recent runs…'}</p>
        )}
      </div>

      <Link
        href="/play"
        className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-ink px-6 py-4 text-base font-bold text-white shadow-[0_10px_30px_rgba(255,107,53,0.3)] transition hover:brightness-110"
      >
        <Zap className="h-5 w-5" aria-hidden />
        Create your account
      </Link>
      <Link
        href="/play#rankings"
        className="flex items-center justify-center gap-2 rounded-2xl border border-line bg-cream/60 px-6 py-4 text-base font-semibold text-ink transition hover:border-ink/30 hover:bg-cream"
      >
        <ExternalLink className="h-4 w-4" aria-hidden />
        Explore the beta first
      </Link>
    </div>
  )
}
