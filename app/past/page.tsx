import type { Metadata } from 'next'
import Link from 'next/link'
import { OlderPuzzles, PastPuzzles } from '@/components/puzzle/PastPuzzles'
import { PuzzleShell } from '@/components/puzzle/PuzzleShell'
import { LearnerDay } from '@/components/puzzle/useLearnerDay'
import { buttonClass } from '@/components/ui/Button'
import { ArrowIcon } from '@/components/ui/Icons'
import { isBeforeLaunch, launchLabel } from '@/lib/launch'
import { ARCHIVE_DAYS, addDays, localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { currentUserId, getPastPuzzles, getPlayed, getPublicAnswers } from '@/lib/puzzles/server'

export const metadata: Metadata = {
  title: 'Past puzzles',
  description: 'Play SQL puzzles from the last 7 days, or read the bug and the fix in older ones. Free, no sign up.',
  alternates: { canonical: '/past' },
}

export default async function PastPage() {
  const tz = await learnerTimeZone()
  const date = localDate(new Date(), tz)
  // Older puzzles are an extra, so a failure there never hides the ones to play.
  const [puzzles, answers, userId] = await Promise.all([getPastPuzzles(tz), getPublicAnswers().catch(() => []), currentUserId()])
  const older = answers.filter(p => p.publishDate < addDays(date, -ARCHIVE_DAYS))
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
      {older.length > 0 && (
        <section aria-labelledby="older-heading" className="mt-10">
          <h2 id="older-heading" className="font-display text-[22px] font-semibold text-text">Older puzzles</h2>
          <p className="mt-2 mb-5 text-[16px] leading-relaxed text-muted">You can no longer play these. Each page shows the query, the bug and the fix.</p>
          <OlderPuzzles puzzles={older} />
        </section>
      )}
    </PuzzleShell>
  )
}
