'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { onAuthStateChanged, signInAnonymously } from 'firebase/auth'
import { onSnapshot } from 'firebase/firestore'
import { ExternalLink, Zap } from 'lucide-react'
import { auth } from '@/lib/firebase'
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
const PLACE_COLORS = ['text-amber-300', 'text-cream/80', 'text-orange-400']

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
    { label: 'Logged today', value: pulse?.today, color: 'text-lime-300' },
    { label: 'Confirmed', value: pulse?.confirmed, color: 'text-brand' },
    { label: 'Courts open', value: COURTS_OPEN, color: 'text-sky-300' },
  ]

  return (
    <div className="mx-auto w-full max-w-md space-y-3 rounded-[2rem] bg-ink p-3 text-cream shadow-[0_30px_80px_rgba(26,22,18,0.35)] sm:p-4">
      <dl className="grid grid-cols-3 divide-x divide-cream/10 rounded-2xl border border-cream/10 bg-cream/[0.03]">
        {stats.map((s) => (
          <div key={s.label} className="px-2 py-4 text-center">
            <dd className={`font-display text-4xl leading-none ${s.color}`}>{s.value ?? '–'}</dd>
            <dt className="mt-2 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-cream/50">{s.label}</dt>
          </div>
        ))}
      </dl>

      <div className="overflow-hidden rounded-2xl border border-cream/10 bg-cream/[0.03]">
        <div className="flex items-center justify-between gap-3 border-b border-cream/10 px-4 py-3">
          <p className="font-display text-lg uppercase tracking-[0.12em] text-cream/90">Top LEO · {city}</p>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-brand/40 bg-brand/10 px-2.5 py-1 text-[0.65rem] font-bold uppercase tracking-[0.15em] text-brand">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand opacity-70 motion-reduce:animate-none" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-brand" />
            </span>
            Live
          </span>
        </div>
        <div className="flex gap-1.5 overflow-x-auto px-4 pt-3" role="tablist" aria-label="City">
          {CITIES.map((c) => (
            <button
              key={c}
              type="button"
              role="tab"
              aria-selected={city === c}
              onClick={() => setCity(c)}
              className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold transition ${
                city === c ? 'bg-cream text-ink' : 'bg-cream/5 text-cream/60 hover:bg-cream/10 hover:text-cream'
              }`}
            >
              {c}
            </button>
          ))}
        </div>
        <ol className="mt-2">
          {failed ? (
            <li className="px-4 py-6 text-center text-sm text-cream/50">Live rankings are unavailable right now.</li>
          ) : rows === null ? (
            [0, 1, 2].map((i) => <li key={i} className="mx-4 my-3 h-12 animate-pulse rounded-xl bg-cream/5" />)
          ) : rows.length === 0 ? (
            <li className="px-4 py-6 text-center text-sm text-cream/60">No ranked players in {city} yet. Be the first.</li>
          ) : (
            rows.map((r) => {
              const place = rows.filter((o) => o.score > r.score).length
              const tied = rows.some((o) => o.uid !== r.uid && o.score === r.score)
              const name = r.username ? `@${r.username}` : r.displayName
              return (
                <li key={r.uid} className="border-t border-cream/5 first:border-t-0">
                  <Link href="/play#rankings" className="flex items-center gap-3 px-4 py-3 transition hover:bg-cream/5">
                    <span className={`w-7 font-display text-2xl ${PLACE_COLORS[place] ?? 'text-cream/60'}`}>
                      {tied ? 'T' : ''}
                      {place + 1}
                    </span>
                    <span
                      className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-gradient-to-br font-display text-base text-ink ${AVATARS[hash(r.uid) % AVATARS.length]}`}
                      aria-hidden
                    >
                      {initials(r.displayName || r.username)}
                    </span>
                    <span className="min-w-0 flex-1 truncate text-base font-semibold">{name}</span>
                    <span className="text-right">
                      <span className="block font-display text-2xl leading-none text-brand">{r.score}</span>
                      {r.calibrating && <span className="text-[0.6rem] font-bold uppercase tracking-wider text-cream/40">Calibrating</span>}
                    </span>
                  </Link>
                </li>
              )
            })
          )}
        </ol>
      </div>

      <div className="overflow-hidden rounded-2xl border border-cream/10 bg-cream/[0.03] py-3 text-sm">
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
        className="flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-brand to-brand-ink px-6 py-4 text-base font-bold text-ink shadow-[0_10px_40px_rgba(255,107,53,0.35)] transition hover:brightness-110"
      >
        <Zap className="h-5 w-5" aria-hidden />
        Create your account
      </Link>
      <Link
        href="/play#rankings"
        className="flex items-center justify-center gap-2 rounded-2xl border border-cream/10 bg-cream/[0.03] px-6 py-4 text-base font-semibold text-cream/80 transition hover:bg-cream/10 hover:text-cream"
      >
        <ExternalLink className="h-4 w-4" aria-hidden />
        Explore the beta first
      </Link>
    </div>
  )
}
