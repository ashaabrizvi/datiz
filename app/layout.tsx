import type { Metadata } from 'next'
import { Fraunces, DM_Sans, IBM_Plex_Mono } from 'next/font/google'
import './globals.css'
import { HEADLINE, SITE_NAME, SITE_URL, SUBLINE } from '@/lib/site'
import { THEME_INIT_SCRIPT } from '@/lib/theme'

// Font roles: Fraunces for greetings and titles, DM Sans for UI, IBM Plex Mono
// for code and tables. globals.css maps these to --font-display/-sans/-mono.
const fraunces = Fraunces({
  subsets: ['latin'],
  weight: ['600', '700'],
  variable: '--font-fraunces',
  display: 'swap',
})

const dmSans = DM_Sans({
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
  variable: '--font-dm-sans',
  display: 'swap',
})

const plexMono = IBM_Plex_Mono({
  subsets: ['latin'],
  weight: ['400', '600'],
  variable: '--font-plex-mono',
  display: 'swap',
  // Used for code and numbers only, so it should not compete with the scripts that make buttons work.
  preload: false,
})

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_NAME,
    template: `%s | ${SITE_NAME}`,
  },
  description: `${SUBLINE} An AI wrote a SQL query with one subtle bug. Spot it, see the fix, keep your streak.`,
  alternates: { canonical: '/' },
  openGraph: {
    title: `${SITE_NAME}: ${HEADLINE}`,
    description: SUBLINE,
    url: SITE_URL,
    siteName: SITE_NAME,
    type: 'website',
  },
  twitter: { card: 'summary_large_image', title: `${SITE_NAME}: ${HEADLINE}`, description: SUBLINE },
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    // data-theme is set by the script below before paint, so React must not
    // complain that the server HTML had no attribute.
    <html lang="en" className={`${fraunces.variable} ${dmSans.variable} ${plexMono.variable}`} suppressHydrationWarning>
      <body>
        {/* First thing in <body>: it runs before any content paints. It also adds the
            theme-color meta from the stylesheet. Not in <head>: injected head content
            has broken React hydration before (docs/DECISIONS.md). */}
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
        {children}
      </body>
    </html>
  )
}
