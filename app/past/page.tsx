import type { Metadata } from 'next'
import Link from 'next/link'
import { PastPuzzles } from '@/components/puzzle/PastPuzzles'
import { PuzzleShell } from '@/components/puzzle/PuzzleShell'
import { LearnerDay } from '@/components/puzzle/useLearnerDay'
import { buttonClass } from '@/components/ui/Button'
import { ArrowIcon } from '@/components/ui/Icons'
import { isBeforeLaunch, launchLabel } from '@/lib/launch'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { currentUserId, getPastPuzzles, getPlayed } from '@/lib/puzzles/server'

export const metadata: Metadata = {
  title: 'Past puzzles',
  description: 'Missed a day? Play SQL puzzles from the last 7 days. Free, no sign up.',
  alternates: { canonical: '/past' },
}

export default async function PastPage() {
  const tz = await learnerTimeZone()
  const date = localDate(new Date(), tz)
  const [puzzles, userId] = await Promise.all([getPastPuzzles(tz), currentUserId()])
  const played = userId ? await getPlayed(userId) : {}
  const prelaunch = isBeforeLaunch(date)

  return (
    <PuzzleShell signedIn={Boolean(userId)}>
      <LearnerDay date={date} />
      <h1 className="font-display text-[28px] font-semibold text-text">Past puzzles</h1>
      {puzzles.length > 0 ? (
        <>
          <p className="mt-2 mb-5 text-[16px] leading-relaxed text-muted">
            Missed a day? Play any puzzle from the last 7 days. Past puzzles do not change your streak or earn XP.
          </p>
          <PastPuzzles puzzles={puzzles} signedIn={Boolean(userId)} played={played} />
          <Link href="/today" className={buttonClass({ size: 'lg', className: 'mt-5 w-full sm:w-auto' })}>
            Go to today&apos;s puzzle <ArrowIcon />
          </Link>
        </>
      ) : (
        <>
          <p className="mt-2 mb-5 text-[16px] leading-relaxed text-muted">
            {prelaunch ? `The first puzzle is on ${launchLabel()}. Past puzzles show here from the day after.` : 'Nothing here yet. Each puzzle appears here the day after it comes out.'}
          </p>
          <Link href={prelaunch ? '/sample' : '/today'} className={buttonClass({ size: 'lg' })}>
            {prelaunch ? 'Try a preview puzzle' : "Go to today's puzzle"} <ArrowIcon />
          </Link>
        </>
      )}
    </PuzzleShell>
  )
}
