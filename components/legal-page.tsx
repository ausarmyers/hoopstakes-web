import type { ReactNode } from 'react'
import { SocialLinks } from '@/components/social-links'

export function LegalPage({
  title,
  updated,
  children,
}: {
  title: string
  updated: string
  children: ReactNode
}) {
  return (
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(255,107,53,0.14),_transparent_55%)] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl rounded-3xl border border-line bg-paper p-6 text-ink shadow-[0_20px_60px_rgba(122,92,46,0.12)] sm:p-10">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-brand-ink">HoopStakes</p>
          <h1 className="font-display text-4xl uppercase tracking-tight text-ink sm:text-6xl">{title}</h1>
          <p className="text-sm italic text-ink-soft">Last updated: {updated}</p>
        </div>
        <div className="space-y-6 text-[15px] leading-7 text-ink/80">{children}</div>
      </div>
      <div className="mt-10">
        <SocialLinks />
      </div>
    </main>
  )
}
