import type { Metadata } from 'next'
import { AppStoreBadge } from '@/components/app-store-badge'
import { GooglePlaySoon } from '@/components/google-play-soon'

type Props = { searchParams: Promise<Record<string, string | string[] | undefined>> }

async function appLink(searchParams: Props['searchParams']) {
  const { id, city } = await searchParams
  if (typeof id !== 'string' || !/^[A-Za-z0-9_-]{1,128}$/.test(id)) return 'hoopstakes://suggest-court'
  const cityParam = typeof city === 'string' && city.length <= 80 ? `&city=${encodeURIComponent(city)}` : ''
  return `hoopstakes://suggest-court?id=${id}${cityParam}`
}

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const title = 'Help add a court to HoopStakes'
  const description = 'A friend wants your endorsement for a local basketball court.'
  return {
    title,
    description,
    robots: { index: false },
    openGraph: { title, description, images: ['https://www.hoopstakes.online/hoopstakes-icon-512.png'] },
    itunes: { appId: '6835634839', appArgument: await appLink(searchParams) },
  }
}

export default async function CourtLinkPage({ searchParams }: Props) {
  return (
    <main className="px-4 py-12 sm:py-20">
      <div className="mx-auto max-w-lg rounded-3xl border border-line bg-paper p-6 text-center sm:p-10">
        <h1 className="font-display text-4xl uppercase tracking-tight text-ink sm:text-5xl">Help add this court</h1>
        <p className="mt-3 text-ink-soft">A friend wants your endorsement. Open HoopStakes to back their court.</p>
        <a
          href={await appLink(searchParams)}
          className="mt-8 block rounded-full bg-brand px-6 py-4 text-lg font-bold text-white transition hover:bg-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2"
        >
          Open in HoopStakes
        </a>
        <p className="mt-8 text-sm text-ink-soft">Don&apos;t have the app? Download it, then tap your friend&apos;s link again.</p>
        <div className="mt-4 flex flex-wrap items-center justify-center gap-3">
          <AppStoreBadge />
          <GooglePlaySoon />
        </div>
      </div>
    </main>
  )
}
