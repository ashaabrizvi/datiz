import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { PuzzleShell } from '@/components/puzzle/PuzzleShell'
import { TodayPuzzle } from '@/components/puzzle/TodayPuzzle'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { currentUserId, getPastPuzzle, getPastPuzzles, getPlayed, getPriorAnswer, getPuzzleWithKey } from '@/lib/puzzles/server'
import { toReveal, type AnswerResult } from '@/lib/puzzles/types'
import { SITE_URL } from '@/lib/site'

type Props = { params: Promise<{ n: string }> }

const loadPast = cache(async (n: string) => (/^[1-9]\d{0,4}$/.test(n) ? getPastPuzzle(Number(n), await learnerTimeZone()) : null))

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { n } = await params
  const puzzle = await loadPast(n).catch(() => null)
  return {
    title: puzzle ? `Puzzle ${puzzle.number}` : 'Past puzzle',
    description: puzzle ? `Datiz puzzle ${puzzle.number}, can you spot the bug?` : undefined,
    // Search engines get these pages in the next step, once they also hold the fix.
    robots: { index: false, follow: true },
  }
}

/** A puzzle from the last 7 days. Today's, future and older numbers go to today's puzzle, so none opens early. */
export default async function PuzzlePage({ params }: Props) {
  const { n } = await params
  const puzzle = await loadPast(n)
  if (!puzzle) redirect('/today')

  const tz = await learnerTimeZone()
  const [past, userId] = await Promise.all([getPastPuzzles(tz), currentUserId()])
  let prior: AnswerResult | null = null
  let played = {}
  if (userId) {
    const [full, record] = await Promise.all([getPuzzleWithKey(puzzle.number), getPlayed(userId)])
    played = record
    const done = full ? await getPriorAnswer(userId, full) : null
    if (full && done) {
      prior = { number: full.number, selected: done.selected, correct: done.correct, streak: done.streak, alreadyAnswered: true, signedIn: true, late: true, ...toReveal(full) }
    }
  }

  return (
    <PuzzleShell signedIn={Boolean(userId)}>
      <Link href="/past" className="mb-3 inline-flex min-h-12 items-center text-[15px] font-semibold text-accent underline underline-offset-4">
        All past puzzles
      </Link>
      <TodayPuzzle
        key={puzzle.number}
        puzzle={puzzle}
        mode="past"
        isToday={false}
        date={localDate(new Date(), tz)}
        signedIn={Boolean(userId)}
        prior={prior}
        past={past}
        played={played}
        siteUrl={SITE_URL}
      />
    </PuzzleShell>
  )
}
