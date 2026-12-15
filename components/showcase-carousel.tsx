'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight } from 'lucide-react'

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

  const slide = SLIDES[index] ?? SLIDES[0]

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
        <div className="flex gap-2" role="group" aria-label="Choose a screen">
          {SLIDES.map((s, i) => {
            const active = i === index
            return (
              <button
                key={s.word}
                type="button"
                aria-pressed={active}
                onClick={() => pick(i)}
                className={`relative overflow-hidden rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wide transition ${
                  active ? 'bg-brand text-white' : 'bg-cream/10 text-cream/60 hover:bg-cream/20 hover:text-cream'
                }`}
              >
                {s.word}
                {active && auto && (
                  <span
                    key={index}
                    aria-hidden
                    onAnimationEnd={() => goTo(index + 1)}
                    className="absolute inset-x-0 bottom-0 h-[3px] origin-left animate-[hs-progress_6s_linear_forwards] bg-white/70 motion-reduce:hidden"
                    style={{ animationPlayState: inView && !hover ? 'running' : 'paused' }}
                  />
                )}
              </button>
            )
          })}
        </div>

        <div key={slide.word} className="animate-in fade-in slide-in-from-bottom-2 duration-500" aria-live="polite">
          <p className="hidden font-display text-6xl uppercase leading-none text-cream sm:mt-6 sm:block lg:text-8xl">
            {slide.word}
            <span className="ml-1 inline-block h-[0.18em] w-[0.18em] bg-brand" />
          </p>
          <h3 className="mt-5 text-xl font-bold text-cream sm:mt-4 sm:text-3xl">{slide.title}</h3>
          <p className="mt-2 max-w-md text-base leading-7 text-cream/65 sm:text-lg sm:leading-8">{slide.body}</p>
          <ul className="mt-5 flex flex-wrap gap-2">
            {slide.points.map((p) => (
              <li key={p} className="rounded-full border border-brand/30 bg-brand/10 px-3 py-1 text-xs font-semibold text-brand sm:text-sm">
                {p}
              </li>
            ))}
          </ul>
        </div>

        <Link
          href="/play"
          className="mt-7 inline-flex items-center gap-2 rounded-full border border-cream/20 px-6 py-3 text-sm font-bold uppercase tracking-wide text-cream transition hover:border-brand hover:bg-brand hover:text-white"
        >
          Try it on the web
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </div>

      <div className="order-1 md:order-2">
        <div className="relative mx-auto max-w-[240px] sm:max-w-xs md:max-w-sm">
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

          <div className="relative mt-4 flex items-center justify-between md:mt-6">
            <button
              type="button"
              onClick={() => pick(index - 1)}
              aria-label="Previous screen"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/15 text-cream transition hover:border-brand hover:bg-brand"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <div className="flex gap-2">
              {SLIDES.map((s, i) => (
                <button
                  key={s.word}
                  type="button"
                  onClick={() => pick(i)}
                  aria-label={`Show ${s.word}`}
                  className={`h-2 rounded-full transition-all ${i === index ? 'w-8 bg-brand' : 'w-2 bg-cream/30 hover:bg-cream/60'}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => pick(index + 1)}
              aria-label="Next screen"
              className="flex h-11 w-11 items-center justify-center rounded-full border border-cream/15 text-cream transition hover:border-brand hover:bg-brand"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
