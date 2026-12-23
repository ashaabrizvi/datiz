import type { Metadata } from 'next'
import { TodayView } from '@/components/puzzle/TodayView'
import { isBeforeLaunch, launchLabel } from '@/lib/launch'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { currentUserId, getPriorAnswer, getPuzzleWithKey } from '@/lib/puzzles/server'
import { toReveal, type AnswerResult } from '@/lib/puzzles/types'
import { SITE_URL } from '@/lib/site'
import { loadToday } from './data'

export async function generateMetadata(): Promise<Metadata> {
  const today = await loadToday().catch(() => null)
  const n = today?.puzzle.number
  const title = n ? `Puzzle ${n}: spot the bug` : "Today's puzzle"
  const description = n ? `Datiz puzzle ${n}, can you spot the bug?` : `Daily puzzles launch ${launchLabel()}. One puzzle a day. About 60 seconds. Free.`
  const images = n ? [{ url: `/puzzle/${n}/opengraph-image`, width: 1200, height: 630, alt: description }] : [{ url: '/opengraph-image', width: 1200, height: 630, alt: description }]
  return {
    title,
    description,
    alternates: { canonical: '/today' },
    openGraph: { title: description, description: 'One puzzle a day. About 60 seconds. Free.', url: `${SITE_URL}/today`, images },
    twitter: { card: 'summary_large_image', title: description, images: images.map(i => i.url) },
  }
}

export default async function TodayPage() {
  const today = await loadToday()
  const date = today?.date ?? localDate(new Date(), await learnerTimeZone())
  const prelaunch = !today && isBeforeLaunch(date)

  const userId = await currentUserId()
  let prior: AnswerResult | null = null
  if (today && userId) {
    const full = await getPuzzleWithKey(today.puzzle.number)
    const done = full ? await getPriorAnswer(userId, full) : null
    if (full && done) {
      prior = { number: full.number, selected: done.selected, correct: done.correct, streak: done.streak, alreadyAnswered: true, signedIn: true, ...toReveal(full) }
    }
  }

  return <TodayView today={today} date={date} prelaunch={prelaunch} signedIn={Boolean(userId)} prior={prior} />
}
