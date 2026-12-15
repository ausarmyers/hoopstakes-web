'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

const SLIDES = [
  {
    word: 'Play',
    src: '/showcase/play.jpg',
    alt: 'HoopStakes Nearby Courts screen showing live courts and players checked in',
    title: 'Find the run before you leave the house',
    body: 'See which courts are live near you, how many people are hooping, and who is looking for a game.',
    points: ['Live courts near you', 'Who is looking for a game', 'One-tap check-in'],
  },
  {
    word: 'Rank',
    src: '/showcase/rank.jpg',
    alt: 'HoopStakes Rankings screen showing the top players in San Diego',
    title: 'See who really runs your city',
    body: 'Every confirmed game moves your LEO rating, so your rank reflects how you actually play.',
    points: ['City leaderboards', 'LEO skill rating', 'Opponent-confirmed results'],
  },
  {
    word: 'Own',
    src: '/showcase/own.jpg',
    alt: 'HoopStakes player profile showing LEO rating, record, and stats',
    title: 'Build a record that speaks for you',
    body: 'Wins, streaks, win rate, and badges. Follow other players and let your game do the talking.',
    points: ['Full stat line', 'Badges as you climb', 'Follow other hoopers'],
  },
]

export function ShowcaseCarousel() {
  const rootRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [auto, setAuto] = useState(true)
  const [inView, setInView] = useState(false)
  const [hover, setHover] = useState(false)

  const goTo = useCallback((i: number) => {
    const track = trackRef.current
    if (!track) return
    const next = (i + SLIDES.length) % SLIDES.length
    track.scrollTo({ left: next * track.clientWidth, behavior: 'smooth' })
  }, [])

  useEffect(() => {
    const track = trackRef.current
    if (!track) return
    const onScroll = () => setIndex(Math.round(track.scrollLeft / track.clientWidth))
    track.addEventListener('scroll', onScroll, { passive: true })
    return () => track.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    const el = rootRef.current
    if (!el) return
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { threshold: 0.4 })
    io.observe(el)
    return () => io.disconnect()
  }, [])

  // Any manual choice ends autoplay for good.
  const pick = (i: number) => {
    setAuto(false)
    goTo(i)
  }

  return (
    <div
      ref={rootRef}
      className="grid items-center gap-8 md:grid-cols-2 md:gap-16"
      role="region"
      aria-roledescription="carousel"
      aria-label="App screens"
      onPointerEnter={() => setHover(true)}
      onPointerLeave={() => setHover(false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') pick(index + 1)
        if (e.key === 'ArrowLeft') pick(index - 1)
      }}
    >
      <div className="order-2 md:order-1">
        <ol className="space-y-2">
          {SLIDES.map((s, i) => {
            const active = i === index
            return (
              <li
                key={s.word}
                className={`relative overflow-hidden rounded-2xl border transition ${
                  active ? 'border-cream/15 bg-cream/[0.06]' : 'border-cream/5 hover:border-cream/15'
                }`}
              >
                <button
                  type="button"
                  onClick={() => pick(i)}
                  aria-current={active ? 'step' : undefined}
                  className="flex w-full items-center gap-4 px-5 py-4 text-left"
                >
                  <span className={`w-6 font-display text-sm tabular-nums ${active ? 'text-brand' : 'text-cream/35'}`}>0{i + 1}</span>
                  <span
                    className={`font-display text-3xl uppercase leading-none tracking-tight sm:text-4xl ${active ? 'text-cream' : 'text-cream/45'}`}
                  >
                    {s.word}
                    {active && <span className="ml-1 inline-block h-[0.18em] w-[0.18em] bg-brand" />}
                  </span>
                  {!active && <span className="ml-auto hidden truncate text-sm text-cream/40 lg:block">{s.title}</span>}
                </button>
                {active && (
                  <div className="animate-in fade-in slide-in-from-bottom-1 px-5 pb-5 duration-500 sm:pl-[3.75rem]" aria-live="polite">
                    <h3 className="text-lg font-bold text-cream sm:text-xl">{s.title}</h3>
                    <p className="mt-1.5 leading-7 text-cream/65">{s.body}</p>
                    <ul className="mt-4 flex flex-wrap gap-2">
                      {s.points.map((p) => (
                        <li key={p} className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand">
                          {p}
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {active && auto && (
                  <span
                    key={index}
                    aria-hidden
                    onAnimationEnd={() => goTo(index + 1)}
                    className="absolute inset-x-0 bottom-0 h-0.5 origin-left animate-[hs-progress_6s_linear_forwards] bg-brand motion-reduce:hidden"
                    style={{ animationPlayState: inView && !hover ? 'running' : 'paused' }}
                  />
                )}
              </li>
            )
          })}
        </ol>
        <Link
          href="/play"
          className="mt-6 inline-flex items-center gap-2 rounded-full bg-brand px-6 py-3 text-sm font-bold uppercase tracking-wide text-white transition hover:bg-brand-ink"
        >
          Try it on the web
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="order-1 md:order-2">
        <div className="relative mx-auto max-w-[260px] sm:max-w-xs md:max-w-sm">
          <div className="absolute -inset-8 rounded-[3rem] bg-brand/30 blur-3xl" />
          <div
            ref={trackRef}
            tabIndex={0}
            aria-label="Swipe to see more screens"
            onPointerDown={() => setAuto(false)}
            className="relative flex snap-x snap-mandatory overflow-x-auto rounded-[2rem] border border-cream/10 shadow-2xl [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand [&::-webkit-scrollbar]:hidden"
          >
            {SLIDES.map((s, i) => (
              <div
                key={s.word}
                className="w-full shrink-0 snap-center"
                role="group"
                aria-roledescription="slide"
                aria-label={`${i + 1} of ${SLIDES.length}: ${s.word}`}
              >
                <Image
                  src={s.src}
                  alt={s.alt}
                  width={1080}
                  height={1351}
                  sizes="(min-width: 768px) 384px, 100vw"
                  className="h-auto w-full select-none"
                  draggable={false}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
