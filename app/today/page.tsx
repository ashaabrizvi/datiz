import type { Metadata } from 'next'
import { TodayView } from '@/components/puzzle/TodayView'
import { isBeforeLaunch, launchLabel } from '@/lib/launch'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { currentUserId, getPastPuzzles, getPlayed, getPriorAnswer, getPuzzleWithKey } from '@/lib/puzzles/server'
import { toReveal, type AnswerResult } from '@/lib/puzzles/types'
import { getReminder } from '@/lib/reminder/server'
import { SITE_URL, SUBLINE } from '@/lib/site'
import { loadToday } from './data'

export async function generateMetadata(): Promise<Metadata> {
  const today = await loadToday().catch(() => null)
  const n = today?.puzzle.number
  const title = n ? `Puzzle ${n}: spot the bug` : "Today's puzzle"
  const description = n ? `Datiz puzzle ${n}, can you spot the bug?` : `Daily puzzles launch ${launchLabel()}. ${SUBLINE}`
  const images = n ? [{ url: `/puzzle/${n}/opengraph-image`, width: 1200, height: 630, alt: description }] : [{ url: '/opengraph-image', width: 1200, height: 630, alt: description }]
  return {
    title,
    description,
    alternates: { canonical: '/today' },
    openGraph: { title: description, description: SUBLINE, url: `${SITE_URL}/today`, images },
    twitter: { card: 'summary_large_image', title: description, images: images.map(i => i.url) },
  }
}

export default async function TodayPage() {
  const tz = await learnerTimeZone()
  // The list of past puzzles is an extra, so a failure there never hides today's puzzle.
  const [today, past] = await Promise.all([loadToday(), getPastPuzzles(tz).catch(() => [])])
  const date = today?.date ?? localDate(new Date(), tz)
  const prelaunch = !today && isBeforeLaunch(date)

  const userId = await currentUserId()
  let prior: AnswerResult | null = null
  const [played, reminder] = userId ? await Promise.all([past.length > 0 ? getPlayed(userId) : {}, getReminder(userId)]) : [{}, null]
  if (today && userId) {
    const full = await getPuzzleWithKey(today.puzzle.number)
    const done = full ? await getPriorAnswer(userId, full) : null
    if (full && done) {
      prior = { number: full.number, selected: done.selected, correct: done.correct, streak: done.streak, alreadyAnswered: true, signedIn: true, ...toReveal(full) }
    }
  }

  return <TodayView today={today} date={date} prelaunch={prelaunch} signedIn={Boolean(userId)} prior={prior} past={past} played={played} reminder={reminder} />
}
