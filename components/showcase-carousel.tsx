'use client'

import { useCallback, useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import { ChevronLeft, ChevronRight } from 'lucide-react'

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
  const trackRef = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)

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

  const slide = SLIDES[index] ?? SLIDES[0]

  return (
    <div
      className="grid items-center gap-6 md:grid-cols-[1fr_1.1fr] md:gap-16"
      role="region"
      aria-roledescription="carousel"
      aria-label="App screens"
      onKeyDown={(e) => {
        if (e.key === 'ArrowRight') goTo(index + 1)
        if (e.key === 'ArrowLeft') goTo(index - 1)
      }}
    >
      <div className="order-2 md:order-1">
        <div className="hidden gap-2 sm:flex" role="group" aria-label="Choose a screen">
          {SLIDES.map((s, i) => (
            <button
              key={s.word}
              type="button"
              aria-pressed={i === index}
              onClick={() => goTo(i)}
              className={`rounded-full px-4 py-1.5 text-sm font-bold uppercase tracking-wide transition ${
                i === index ? 'bg-brand text-white' : 'bg-cream/10 text-cream/60 hover:bg-cream/20 hover:text-cream'
              }`}
            >
              {s.word}
            </button>
          ))}
        </div>

        <div key={slide.word} className="animate-in fade-in slide-in-from-bottom-2 duration-500" aria-live="polite">
          <p className="hidden font-display text-5xl uppercase leading-none text-cream sm:mt-5 sm:block sm:text-7xl md:mt-8 lg:text-8xl">
            {slide.word}
            <span className="ml-1 inline-block h-[0.18em] w-[0.18em] bg-brand" />
          </p>
          <h3 className="text-xl font-bold text-cream sm:mt-3 sm:text-3xl md:mt-5">{slide.title}</h3>
          <p className="mt-2 max-w-md text-base leading-7 text-cream/65 sm:text-lg sm:leading-8 md:mt-3">{slide.body}</p>
          <ul className="mt-6 hidden space-y-3 sm:block">
            {slide.points.map((p) => (
              <li key={p} className="flex items-center gap-3 font-medium text-cream/90">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand/20 text-brand">
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5" aria-hidden="true">
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-8 8a1 1 0 0 1-1.4 0l-4-4a1 1 0 1 1 1.4-1.4L8 12.6l7.3-7.3a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                </span>
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div className="order-1 md:order-2">
        <div className="relative mx-auto max-w-[220px] sm:max-w-xs md:max-w-sm">
          <div className="absolute -inset-8 rounded-[3rem] bg-brand/30 blur-3xl" />
          <div
            ref={trackRef}
            tabIndex={0}
            aria-label="Swipe to see more screens"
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
              onClick={() => goTo(index - 1)}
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
                  onClick={() => goTo(i)}
                  aria-label={`Show ${s.word}`}
                  className={`h-2 rounded-full transition-all ${i === index ? 'w-8 bg-brand' : 'w-2 bg-cream/30 hover:bg-cream/60'}`}
                />
              ))}
            </div>
            <button
              type="button"
              onClick={() => goTo(index + 1)}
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
