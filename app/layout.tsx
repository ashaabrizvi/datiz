import type { Metadata } from 'next'
import { DM_Sans, DM_Serif_Display, DM_Mono } from 'next/font/google'
import './globals.css'
import { SITE_NAME, SITE_URL, TAGLINE, TAGLINE_2 } from '@/lib/site'

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['300', '400', '500'],
  variable: '--font-sans',
  display: 'swap',
})

const dmSerif = DM_Serif_Display({
  subsets: ['latin'],
  weight: '400',
  variable: '--font-serif',
  display: 'swap',
})

const dmMono = DM_Mono({
  subsets: ['latin'],
  weight: ['400', '500'],
  variable: '--font-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: `${SITE_NAME}: ${TAGLINE}`,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${TAGLINE} ${TAGLINE_2} One short SQL, Python, Excel or Business Case challenge a day.`,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${SITE_NAME}: ${TAGLINE}`,
    description: TAGLINE_2,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
  },
  twitter: { card: 'summary', title: SITE_NAME, description: `${TAGLINE} ${TAGLINE_2}` },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="en" className={`${dmSans.variable} ${dmSerif.variable} ${dmMono.variable}`}>
      <body>{children}</body>
    </html>
  )
}
