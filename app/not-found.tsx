import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { buttonClass } from '@/components/ui/Button'

export const metadata: Metadata = { title: 'Page not found' }

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col bg-bg">
      <SiteHeader />
      <main className="mx-auto flex w-full max-w-[720px] flex-1 flex-col items-center justify-center px-4 py-16 text-center sm:px-6">
        <h1 className="mb-3 font-display text-[30px] leading-tight font-semibold text-text">We could not find that page</h1>
        <p className="mb-6 text-[16px] text-muted">The link may be old or mistyped.</p>
        <Link href="/today" className={buttonClass({ size: 'lg' })}>Go to the daily puzzle</Link>
      </main>
      <SiteFooter />
    </div>
  )
}
