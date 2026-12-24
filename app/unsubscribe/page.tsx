import type { Metadata } from 'next'
import Link from 'next/link'
import { z } from 'zod'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { LinkUsed, StopEmails, Stopped } from '@/components/reminder/StopEmails'

export const metadata: Metadata = {
  title: 'Stop the daily email',
  robots: { index: false, follow: false },
  // The link holds a private token.
  referrer: 'no-referrer',
}

/** Where "Stop these emails" in the daily email leads. No sign in needed. */
export default async function UnsubscribePage({ searchParams }: { searchParams: Promise<{ t?: string | string[]; done?: string }> }) {
  const { t, done } = await searchParams
  const token = z.uuid().safeParse(t)
  return (
    <div className="min-h-screen bg-bg">
      <SiteHeader />
      <main className="mx-auto min-h-[50vh] w-full max-w-[720px] px-4 py-12 sm:px-6 sm:py-16">
        <h1 className="mb-5 font-display text-[30px] font-semibold text-text">Daily email</h1>
        {done === '1' ? (
          <Stopped />
        ) : done === 'used' ? (
          <LinkUsed />
        ) : token.success ? (
          <>
            {done === 'failed' && <p className="mb-4 text-[16px] font-semibold text-text">We could not stop the email.</p>}
            <StopEmails token={token.data} />
          </>
        ) : (
          <p className="text-[16px] leading-relaxed text-text">
            This link is not complete. Open it from the email again, or turn the email off in{' '}
            <Link href="/settings" className="font-semibold text-accent underline underline-offset-4">Settings</Link>.
          </p>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
