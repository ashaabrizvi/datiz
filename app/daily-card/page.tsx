import type { Metadata } from 'next'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { LearnerDay } from '@/components/puzzle/useLearnerDay'
import { DailyCard } from '@/components/share/DailyCard'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { getYesterdayPuzzle } from '@/lib/puzzles/server'
import { SITE_URL } from '@/lib/site'

// For posting yesterday's puzzle. Not linked from the site and kept out of search.
export const metadata: Metadata = {
  title: "Yesterday's puzzle card",
  robots: { index: false, follow: false },
  alternates: { canonical: '/daily-card' },
}

export default async function DailyCardPage() {
  const tz = await learnerTimeZone()
  const puzzle = await getYesterdayPuzzle(tz)
  return (
    <div className="min-h-screen bg-bg">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        <LearnerDay date={localDate(new Date(), tz)} />
        <h1 className="mb-2 font-display text-[26px] font-semibold text-text">Yesterday&apos;s puzzle card</h1>
        {puzzle ? (
          <>
            <p className="mb-5 text-[15px] text-muted">Save the image and post it. It shows the question only, never the answer. Post it after 13:30 India time, when the day has also ended in Los Angeles.</p>
            <DailyCard key={puzzle.number} number={puzzle.number} prompt={puzzle.prompt} aiQuery={puzzle.aiQuery} siteUrl={SITE_URL} />
          </>
        ) : (
          <p className="text-[15px] text-muted">There was no puzzle yesterday. The card appears here the day after each puzzle.</p>
        )}
      </main>
      <SiteFooter />
    </div>
  )
}
