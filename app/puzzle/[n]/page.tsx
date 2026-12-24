import type { Metadata } from 'next'
import Link from 'next/link'
import { redirect } from 'next/navigation'
import { cache } from 'react'
import { AnswerFold, PuzzleAnswer } from '@/components/puzzle/PuzzleAnswer'
import { PuzzleShell } from '@/components/puzzle/PuzzleShell'
import { TodayPuzzle } from '@/components/puzzle/TodayPuzzle'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { currentUserId, getPastPuzzle, getPastPuzzles, getPlayed, getPriorAnswer, getPublicAnswer, getPuzzleWithKey } from '@/lib/puzzles/server'
import { BUG_TOPICS, answerDescription } from '@/lib/puzzles/topics'
import { toReveal, type AnswerResult } from '@/lib/puzzles/types'
import { SITE_URL } from '@/lib/site'

type Props = { params: Promise<{ n: string }> }

/** `playable`: from the last 7 days. `answer`: set once the puzzle's day has ended everywhere. */
const load = cache(async (n: string) => {
  if (!/^[1-9]\d{0,4}$/.test(n)) return { playable: null, answer: null }
  const [playable, answer] = await Promise.allSettled([getPastPuzzle(Number(n), await learnerTimeZone()), getPublicAnswer(Number(n))])
  if (playable.status === 'rejected') throw playable.reason
  // A puzzle can be played even when its answer fails to load. With nothing to play, fail, so
  // search engines try again instead of being sent to today's puzzle.
  if (answer.status === 'rejected' && !playable.value) throw answer.reason
  return { playable: playable.value, answer: answer.status === 'fulfilled' ? answer.value : null }
})

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { n } = await params
  const { playable, answer } = await load(n).catch(() => ({ playable: null, answer: null }))
  const puzzle = playable ?? answer
  if (!puzzle) return { title: 'Past puzzle', robots: { index: false, follow: true } }

  const path = `/puzzle/${puzzle.number}`
  // Link previews never give the answer away, whatever the age of the puzzle.
  const share = `Datiz puzzle ${puzzle.number}, can you spot the bug?`
  const images = [{ url: `${path}/opengraph-image`, width: 1200, height: 630, alt: share }]
  // While a puzzle can be played, the title and description do not name the bug.
  const words = !playable && answer
    ? { title: `${BUG_TOPICS[answer.bugType]}: SQL puzzle ${answer.number}`, description: answerDescription(answer) }
    : { title: `SQL puzzle ${puzzle.number}: ${puzzle.title}`, description: `An AI wrote this SQL query and it has one bug. Can you spot it? Play puzzle ${puzzle.number} on Datiz, free and without an account.` }
  return {
    ...words,
    alternates: { canonical: path },
    robots: { index: Boolean(answer), follow: true },
    openGraph: { title: share, description: 'An AI wrote the query. It has one bug.', url: `${SITE_URL}${path}`, type: 'article', images },
    twitter: { card: 'summary_large_image', title: share, images: images.map(i => i.url) },
  }
}

/**
 * A past puzzle. From the last 7 days: play it, or open the answer. Older: read the
 * answer. Today's, future and unknown numbers go to today's puzzle, so none opens early.
 */
export default async function PuzzlePage({ params }: Props) {
  const { n } = await params
  const { playable, answer } = await load(n)
  if (!playable && !answer) redirect('/today')

  const userId = await currentUserId()
  const back = (
    <Link href="/past" className="mb-3 inline-flex min-h-12 items-center text-[15px] font-semibold text-accent underline underline-offset-4">
      All past puzzles
    </Link>
  )
  if (!playable) {
    return <PuzzleShell signedIn={Boolean(userId)}>{back}<PuzzleAnswer puzzle={answer!} /></PuzzleShell>
  }

  const tz = await learnerTimeZone()
  const past = await getPastPuzzles(tz)
  let prior: AnswerResult | null = null
  let played = {}
  if (userId) {
    const [full, record] = await Promise.all([getPuzzleWithKey(playable.number), getPlayed(userId)])
    played = record
    const done = full ? await getPriorAnswer(userId, full) : null
    if (full && done) {
      prior = { number: full.number, selected: done.selected, correct: done.correct, streak: done.streak, alreadyAnswered: true, signedIn: true, late: true, ...toReveal(full) }
    }
  }

  return (
    <PuzzleShell signedIn={Boolean(userId)}>
      {back}
      <TodayPuzzle
        key={playable.number}
        puzzle={playable}
        mode="past"
        isToday={false}
        date={localDate(new Date(), tz)}
        signedIn={Boolean(userId)}
        prior={prior}
        past={past}
        played={played}
        siteUrl={SITE_URL}
        answerFold={answer && <AnswerFold puzzle={answer} />}
      />
    </PuzzleShell>
  )
}
