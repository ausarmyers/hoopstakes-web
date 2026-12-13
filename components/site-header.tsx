'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { Menu, X } from 'lucide-react'

const SECTIONS = [
  { id: 'app', label: 'The App' },
  { id: 'courts', label: 'Courts' },
  { id: 'leo', label: 'LEO Rank' },
  { id: 'faq', label: 'FAQ' },
  { id: 'support', label: 'Support' },
]

const NAV = [
  { label: 'Home', href: '/' },
  { label: 'The App', href: '/#app' },
  { label: 'Find Courts', href: '/#courts' },
  { label: 'LEO Rank', href: '/#leo' },
  { label: 'FAQ', href: '/#faq' },
  { label: 'Follow Us', href: '/#follow' },
  { label: 'Support', href: '/#support' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)
  const [active, setActive] = useState<string | null>(null)
  const pathname = usePathname()

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  useEffect(() => {
    if (pathname !== '/') {
      setActive(null)
      return
    }
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          const id = e.target.id
          if (e.isIntersecting) setActive(id)
          else setActive((prev) => (prev === id ? null : prev))
        })
      },
      { rootMargin: '-45% 0px -50% 0px' },
    )
    SECTIONS.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [pathname])

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Image src="/hoopstakes-icon-512.png" alt="" width={32} height={32} className="rounded-lg" />
          <span className="font-display text-xl uppercase tracking-wide text-ink">HoopStakes</span>
        </Link>

        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {SECTIONS.map((s) => (
            <Link
              key={s.id}
              href={`/#${s.id}`}
              aria-current={active === s.id ? 'location' : undefined}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                active === s.id ? 'bg-ink text-cream' : 'text-ink-soft hover:bg-line/60 hover:text-ink'
              }`}
            >
              {s.label}
            </Link>
          ))}
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          aria-controls="site-menu"
          className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-line bg-paper text-ink transition hover:border-brand hover:bg-brand hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {open && (
        <nav id="site-menu" className="border-t border-line bg-cream">
          <ul className="mx-auto grid max-w-6xl gap-1 px-4 py-3 sm:grid-cols-2">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-xl px-3 py-3 font-display text-2xl uppercase tracking-wide text-ink/80 transition hover:bg-paper hover:text-brand"
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      )}
    </header>
  )
}
