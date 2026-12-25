import type { Metadata } from 'next'
import { Anton, Geist, Geist_Mono } from 'next/font/google'
import { Analytics } from '@vercel/analytics/next'
import { SiteHeader } from '@/components/site-header'
import { PanelHost } from '@/components/info-panels'
import './globals.css'

const _geist = Geist({ subsets: ["latin"] });
const _geistMono = Geist_Mono({ subsets: ["latin"] });
const anton = Anton({ subsets: ['latin'], weight: '400', variable: '--font-anton' });

export const metadata: Metadata = {
  title: 'HoopStakes',
  description: 'Find pickup basketball, play fair 1v1s, and track your LEO skill rank.',
  generator: 'v0.app',
  itunes: { appId: '6835634839' },
  icons: {
    icon: [
      { url: '/favicon-32x32.png', sizes: '32x32', type: 'image/png' },
      { url: '/favicon-48x48.png', sizes: '48x48', type: 'image/png' },
      { url: '/hoopstakes-icon-512.png', sizes: '512x512', type: 'image/png' },
    ],
    apple: '/apple-touch-icon.png',
  },
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`scroll-smooth ${anton.variable}`}>
      <body className="bg-cream font-sans text-ink antialiased selection:bg-brand selection:text-white">
        <SiteHeader />
        {children}
        <PanelHost />
        {process.env.NODE_ENV === 'production' && <Analytics />}
      </body>
    </html>
  )
}
