import type { Metadata } from 'next'
import { PlayApp } from '@/components/play/play-app'

export const metadata: Metadata = {
  title: 'Play on the web | HoopStakes',
  description: 'Claim your HoopStakes handle, log 1v1 results, and see your city ranks. Same account as the app.',
}

export default function PlayPage() {
  return (
    <main className="mx-auto w-full max-w-xl px-4 pb-20 pt-6">
      <PlayApp />
    </main>
  )
}
