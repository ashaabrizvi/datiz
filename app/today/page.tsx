import type { Metadata } from 'next'
import Link from 'next/link'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { BottomNav } from '@/components/nav/BottomNav'
import { TopNav } from '@/components/nav/TopNav'
import { TodayPuzzle } from '@/components/puzzle/TodayPuzzle'
import { buttonClass } from '@/components/ui/Button'
import { currentUserId, getPriorAnswer, getPuzzleWithKey } from '@/lib/puzzles/server'
import { toReveal, type AnswerResult } from '@/lib/puzzles/types'
import { SITE_URL } from '@/lib/site'
import { loadToday } from './data'

export async function generateMetadata(): Promise<Metadata> {
  const today = await loadToday().catch(() => null)
  const n = today?.puzzle.number
  const title = n ? `Puzzle ${n}: spot the bug` : "Today's puzzle"
  const description = n ? `Datiz puzzle ${n}, can you spot the bug?` : 'One puzzle a day. About 60 seconds. Free.'
  const images = n ? [{ url: `/puzzle/${n}/opengraph-image`, width: 1200, height: 630, alt: description }] : undefined
  return {
    title,
    description,
    alternates: { canonical: '/today' },
    openGraph: { title: description, description: 'One puzzle a day. About 60 seconds. Free.', url: `${SITE_URL}/today`, images },
    twitter: { card: 'summary_large_image', title: description, images: images?.map(i => i.url) },
  }
}

export default async function TodayPage() {
  const today = await loadToday()

  const userId = await currentUserId()
  const signedIn = Boolean(userId)
  let prior: AnswerResult | null = null
  if (today) {
    if (userId) {
      const full = await getPuzzleWithKey(today.puzzle.number)
      const done = full ? await getPriorAnswer(userId, full) : null
      if (full && done) {
        prior = { number: full.number, selected: done.selected, correct: done.correct, streak: done.streak, alreadyAnswered: true, signedIn: true, ...toReveal(full) }
      }
    }
  }

  return (
    <div className="min-h-screen bg-bg">
      {/* Signed-in visitors keep the app navigation; everyone else sees the site header. */}
      {signedIn ? <TopNav isAuth /> : <SiteHeader />}
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">
        {today ? (
          <TodayPuzzle
            // Remount when the server picks a different puzzle (for example after the time zone is known).
            key={today.puzzle.number}
            puzzle={today.puzzle}
            isToday={today.isToday}
            date={today.date}
            signedIn={signedIn}
            prior={prior}
            siteUrl={SITE_URL}
          />
        ) : (
          <div className="rounded-card border border-border bg-card p-6 text-center">
            <h1 className="mb-2 font-display text-[24px] font-semibold text-text">The first puzzle is on its way</h1>
            <p className="mb-5 text-[15px] text-muted">Join early access and we will tell you when daily puzzles start.</p>
            <Link href="/#early-access" className={buttonClass({ size: 'lg' })}>Join early access</Link>
          </div>
        )}
      </main>
      <SiteFooter />
      {signedIn && <BottomNav />}
    </div>
  )
}
