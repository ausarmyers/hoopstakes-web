'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { Menu, X } from 'lucide-react'
import { openPanel, type PanelId } from '@/components/info-panels'

const PANEL_NAV: { label: string; hint: string; panel: PanelId }[] = [
  { label: 'Find Courts', hint: 'Search courts and get directions', panel: 'courts' },
  { label: 'How It Works', hint: 'Check in, play, climb', panel: 'how' },
  { label: 'LEO Rank', hint: 'How your skill rating works', panel: 'leo' },
  { label: 'FAQ', hint: 'Quick answers', panel: 'faq' },
  { label: 'Support', hint: 'Get help from our team', panel: 'support' },
]

const LINKS = [
  { label: 'Home', href: '/' },
  { label: 'Claim your handle (web beta)', href: '/play' },
  { label: 'Privacy Policy', href: '/privacy' },
  { label: 'Terms of Service', href: '/terms' },
]

export function SiteHeader() {
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open])

  const show = (panel: PanelId) => {
    setOpen(false)
    openPanel(panel)
  }

  return (
    <header className="sticky top-0 z-50 border-b border-line bg-cream/85 backdrop-blur-lg">
      <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-4 py-3">
        <Link href="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <Image src="/hoopstakes-icon-512.png" alt="" width={32} height={32} className="rounded-lg" />
          <span className="font-display text-xl uppercase tracking-wide text-ink">HoopStakes</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => show('courts')}
            className="hidden rounded-full bg-ink px-5 py-2.5 text-sm font-bold text-cream transition hover:bg-brand sm:inline-flex"
          >
            Find a court
          </button>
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
      </div>

      {open && (
        <nav id="site-menu" className="border-t border-line bg-cream animate-in fade-in slide-in-from-top-2 duration-200">
          <div className="mx-auto grid max-w-6xl gap-6 px-4 py-5 md:grid-cols-[2fr_1fr]">
            <ul className="grid gap-1 sm:grid-cols-2">
              {PANEL_NAV.map((item) => (
                <li key={item.panel}>
                  <button
                    type="button"
                    onClick={() => show(item.panel)}
                    className="group block w-full rounded-2xl px-4 py-3 text-left transition hover:bg-paper"
                  >
                    <span className="block font-display text-2xl uppercase tracking-wide text-ink transition group-hover:text-brand">
                      {item.label}
                    </span>
                    <span className="block text-sm text-ink-soft">{item.hint}</span>
                  </button>
                </li>
              ))}
            </ul>
            <ul className="flex flex-col gap-1 border-t border-line pt-4 md:border-l md:border-t-0 md:pl-6 md:pt-0">
              {LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={() => setOpen(false)}
                    className="block rounded-xl px-4 py-2 font-semibold text-ink-soft transition hover:bg-paper hover:text-ink"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </nav>
      )}
    </header>
  )
}
