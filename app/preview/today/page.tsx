import { notFound } from 'next/navigation'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { TodayPuzzle } from '@/components/puzzle/TodayPuzzle'
import { addDays } from '@/lib/puzzles/date'
import { toPublic } from '@/lib/puzzles/types'
import { SQL_PUZZLES } from '@/puzzles/sql'
import { SITE_URL } from '@/lib/site'

// Local design review only. Production returns 404. Answers need DATIZ_LOCAL_PUZZLES=1.
// ?empty=1 shows yesterday's puzzle with its label, ?fail=1 makes answering fail.
export default async function TodayPreviewPage({ searchParams }: { searchParams: Promise<{ empty?: string; fail?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { empty, fail } = await searchParams
  const today = new Date().toISOString().slice(0, 10)
  const base = SQL_PUZZLES[empty === '1' ? 12 : 13]
  const puzzle = { ...toPublic(base), publishDate: empty === '1' ? addDays(today, -1) : today }
  return (
    <div className="min-h-screen bg-bg">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-24 sm:px-6 sm:pt-10 md:pb-16">
        <TodayPuzzle
          puzzle={puzzle}
          isToday={empty !== '1'}
          date={today}
          signedIn={false}
          prior={null}
          siteUrl={SITE_URL}
          answerUrl={fail === '1' ? '/api/puzzle/answer-unavailable' : undefined}
        />
      </main>
      <SiteFooter />
    </div>
  )
}
