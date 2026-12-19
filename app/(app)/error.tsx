'use client'
import Link from 'next/link'
import { TopNav } from '@/components/nav/TopNav'
import { Button, buttonClass } from '@/components/ui/Button'
import { AlertIcon } from '@/components/ui/Icons'

// Shown when a signed-in page fails to load. Nothing the learner did is lost.
export default function AppError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <main className="mx-auto w-full max-w-[680px] px-4 pt-10 pb-28 sm:px-6">
        <section role="alert" className="rounded-card border border-border bg-card p-6 text-center sm:p-8">
          <AlertIcon size={28} className="mx-auto text-error" />
          <h1 className="mt-3 font-display text-[24px] font-semibold text-text">This page did not load</h1>
          <p className="mx-auto mt-2 max-w-[42ch] text-[15px] text-muted">
            Your streak and answers are safe. It is usually a weak connection. Try again, or go back to today&apos;s challenge.
          </p>
          <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
            <Button size="lg" onClick={reset}>Try again</Button>
            <Link href="/challenge" className={buttonClass({ variant: 'outline', size: 'lg' })}>Today&apos;s challenge</Link>
          </div>
        </section>
      </main>
    </div>
  )
}
