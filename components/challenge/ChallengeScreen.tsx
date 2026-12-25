'use client'
import { useState } from 'react'
import Link from 'next/link'
import { buttonClass } from '@/components/ui/Button'
import { launchLabel } from '@/lib/launch'
import { QuizFlow, type Challenge } from './QuizFlow'

interface Props {
  /** The next question, or null when every question is answered. */
  challenge: Challenge | null
  total: number
  answered: number
  right: number
  /** Before the first daily puzzle. */
  prelaunch?: boolean
  submit?: React.ComponentProps<typeof QuizFlow>['submit']
  explain?: React.ComponentProps<typeof QuizFlow>['explain']
}

/** Practice: how far the learner is, one question at a time, and a score at the end. */
export function ChallengeScreen({ challenge, total, answered: before, right, prelaunch = false, submit, explain }: Props) {
  const [justAnswered, setJustAnswered] = useState(false)
  const answered = before + (justAnswered ? 1 : 0)

  return (
    <main className="mx-auto w-full max-w-[680px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">
      <div className="mb-5">
        <h1 className="font-display text-[30px] leading-tight font-semibold text-text sm:text-[34px]">Practice</h1>
        {total > 0 && (
          <>
            <p className="mt-1 text-[15px] text-text">
              <span className="font-semibold">{answered} of {total}</span> SQL questions answered.
            </p>
            <div aria-hidden="true" className="mt-3 h-2 overflow-hidden rounded-full border border-control">
              <div className="h-full bg-accent" style={{ width: `${(answered / total) * 100}%` }} />
            </div>
          </>
        )}
        <p className="mt-3 text-[14px] text-muted">
          A right answer earns XP. Practice does not change your streak. Only the daily puzzle does.
        </p>
      </div>

      {challenge ? (
        <QuizFlow
          challenge={challenge}
          isLast={before + 1 >= total}
          onResult={() => setJustAnswered(true)}
          submit={submit}
          explain={explain}
        />
      ) : (
        <section className="rounded-card border border-border bg-card p-8 text-center">
          <h2 className="font-display text-[22px] font-semibold text-text">
            {total > 0 ? `You got ${right} of ${total} right` : 'No questions here yet'}
          </h2>
          <p className="mx-auto mt-2 max-w-[40ch] text-[15px] text-muted">
            {total > 0 && 'You have answered every Practice question. '}
            {prelaunch ? `Daily puzzles start on ${launchLabel()}.` : 'There is a new puzzle every day.'}
          </p>
          <Link href={prelaunch ? '/sample' : '/today'} className={buttonClass({ size: 'lg', className: 'mt-5' })}>
            {prelaunch ? 'Try a preview puzzle' : "Go to today's puzzle"}
          </Link>
        </section>
      )}
    </main>
  )
}
