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
    <main className="min-h-screen bg-[radial-gradient(ellipse_at_top,_rgba(249,115,22,0.18),_transparent_55%)] px-4 py-10 sm:py-16">
      <div className="mx-auto max-w-4xl rounded-3xl bg-white p-6 text-slate-900 shadow-[0_30px_120px_rgba(0,0,0,0.5)] sm:p-10">
        <div className="mb-8 space-y-2">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-orange-500">HoopStakes</p>
          <h1 className="text-3xl font-black tracking-tight text-slate-950 sm:text-5xl">{title}</h1>
          <p className="text-sm italic text-slate-500">Last updated: {updated}</p>
        </div>
        <div className="space-y-6 text-[15px] leading-7 text-slate-700">{children}</div>
      </div>
      <div className="mt-10">
        <SocialLinks />
      </div>
    </main>
  )
}
