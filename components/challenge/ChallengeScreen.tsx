'use client'
import { useState } from 'react'
import Link from 'next/link'
import { buttonClass } from '@/components/ui/Button'
import { Greeting } from './Greeting'
import { StreakRow } from './StreakRow'
import { QuizFlow, type Challenge, type SubmitResult } from './QuizFlow'

interface Props {
  name: string
  streak: number
  /** attempted_at timestamps from the last 7 days. */
  activeTimestamps: string[]
  doneToday: boolean
  challenge: Challenge | null
  submit?: React.ComponentProps<typeof QuizFlow>['submit']
  explain?: React.ComponentProps<typeof QuizFlow>['explain']
}

/** The daily challenge screen: greeting, streak row, challenge card and result. */
export function ChallengeScreen({ name, streak: initialStreak, activeTimestamps, doneToday: initialDone, challenge, submit, explain }: Props) {
  const [streak, setStreak] = useState(initialStreak)
  const [doneToday, setDoneToday] = useState(initialDone)
  const [pulseKey, setPulseKey] = useState(0)

  function onResult(r: SubmitResult) {
    if (r.already_attempted) return
    setDoneToday(true)
    if (typeof r.current_streak === 'number' && r.current_streak > streak) {
      setStreak(r.current_streak)
      setPulseKey(k => k + 1)
    }
  }

  return (
    <main className="mx-auto w-full max-w-[680px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">
      <div className="mb-5 flex flex-col gap-4">
        <Greeting name={name} />
        <StreakRow streak={streak} activeTimestamps={activeTimestamps} doneToday={doneToday} pulseKey={pulseKey} />
      </div>

      {challenge ? (
        <QuizFlow challenge={challenge} onResult={onResult} submit={submit} explain={explain} />
      ) : (
        <section className="rounded-card border border-border bg-card p-8 text-center">
          <h2 className="font-display text-[22px] font-semibold text-text">No challenge today yet</h2>
          <p className="mx-auto mt-2 max-w-[40ch] text-[15px] text-muted">
            Today&apos;s challenge is still being written. Your streak is safe. Come back later today.
          </p>
          <Link href="/dashboard" className={buttonClass({ variant: 'outline', className: 'mt-5' })}>
            See your progress
          </Link>
        </section>
      )}
    </main>
  )
}
