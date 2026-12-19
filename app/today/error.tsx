'use client'
import { buttonClass } from '@/components/ui/Button'
import { AlertIcon } from '@/components/ui/Icons'

export default function TodayError({ reset }: { error: Error; reset: () => void }) {
  return (
    <main className="mx-auto w-full max-w-[720px] px-4 pt-10 pb-24 sm:px-6">
      <div role="alert" className="rounded-card border-2 border-error bg-card p-6">
        <p className="mb-2 flex items-center gap-2 text-[17px] font-semibold text-text">
          <AlertIcon className="text-error" /> Could not load today&apos;s puzzle
        </p>
        <p className="mb-4 text-[15px] text-muted">Check your connection and try again.</p>
        <button type="button" onClick={reset} className={buttonClass({ size: 'lg' })}>Try again</button>
      </div>
    </main>
  )
}
