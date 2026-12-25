import Link from 'next/link'
import { launchLabel } from '@/lib/launch'
import { practiceFirst } from '@/lib/practice'
import { dayCount } from '@/lib/puzzles/date'
import { StreakCalendar } from '@/components/dashboard/StreakCalendar'
import { LearnerDay } from '@/components/puzzle/useLearnerDay'
import { TopNav } from '@/components/nav/TopNav'
import { Card } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'
import { CheckIcon, CrossIcon } from '@/components/ui/Icons'

const TRACK_LABELS: Record<string, string> = {
  sql: 'SQL', python: 'Python', excel: 'Excel', biz: 'Business Case',
}

export interface DashboardAttempt {
  id: string
  title: string
  track: string
  difficulty: string
  isCorrect: boolean
  xpEarned: number
  /** YYYY-MM-DD on the learner's calendar. */
  attemptedOn: string
}

interface Props {
  /** YYYY-MM-DD on the learner's calendar. */
  today: string
  name: string
  xpTotal: number
  xpInfo: { current: number; needed: number; level: number }
  accuracy: number
  currentStreak: number
  longestStreak: number
  lastActiveDate: string | null
  completedToday: boolean
  attempts: DashboardAttempt[]
}

function formatDay(date: string, options: Intl.DateTimeFormatOptions): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-US', { ...options, timeZone: 'UTC' })
}

/** Progress page markup. Data comes from the page (or the design preview). */
export function DashboardView({ today, name, xpTotal, xpInfo, accuracy, currentStreak, longestStreak, lastActiveDate, completedToday, attempts }: Props) {
  // Until daily puzzles start, Practice takes the place of today's puzzle.
  const practice = practiceFirst(today)
  const xpPct = Math.min(100, (xpInfo.current / xpInfo.needed) * 100)

  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <LearnerDay date={today} />
      <main className="mx-auto w-full max-w-[920px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">

        {/* Header */}
        <div className="mb-6">
          <p className="mb-1 text-[14px] text-muted">
            {formatDay(today, { weekday: 'long', month: 'long', day: 'numeric' })}
          </p>
          <h1 className="font-display text-[28px] leading-tight font-semibold text-text sm:text-[34px]">
            Welcome back, {name}
          </h1>
          <p className="mt-1 text-[15px] text-text">
            {currentStreak ? (
              <><span className="font-semibold text-streak">{currentStreak}-day</span> streak. {completedToday ? 'See you tomorrow.' : 'Keep it going today.'}</>
            ) : completedToday
              ? 'Puzzle done for today. See you tomorrow.'
              : practice
                ? `Daily puzzles start on ${launchLabel()}. Practice is open now.`
                : "Play today's puzzle to start your streak."}
          </p>
        </div>

        {/* Today's puzzle */}
        <Card className="mb-4 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-[20px] font-semibold text-text">
              {completedToday ? (
                <span className="inline-flex items-center gap-2"><CheckIcon className="text-success" /> Done for today</span>
              ) : practice ? 'Practice' : "Today's puzzle"}
            </h2>
            <p className="mt-1 text-[14px] text-muted">
              {completedToday ? 'Come back tomorrow to keep your streak.' : practice ? 'Short SQL questions. A right answer earns XP.' : 'About 60 seconds. One question.'}
            </p>
          </div>
          <Link href={practice ? '/challenge' : '/today'} className={buttonClass({ size: 'lg', variant: completedToday ? 'outline' : 'primary', className: 'w-full sm:w-auto' })}>
            {completedToday ? "See today's puzzle" : practice ? 'Go to Practice' : "Play today's puzzle"}
          </Link>
        </Card>

        {/* Quick stats */}
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: 'Total XP', value: xpTotal.toLocaleString() },
            { label: 'Level', value: `${xpInfo.level}` },
            { label: 'Accuracy, last 10', value: `${accuracy}%` },
            { label: 'Best streak', value: dayCount(longestStreak) },
          ].map(({ label, value }) => (
            <div key={label} className="rounded-card border border-border bg-card px-4 py-4">
              <div className="font-display text-[26px] font-semibold text-text">{value}</div>
              <div className="text-[13px] text-muted">{label}</div>
            </div>
          ))}
        </div>

        {/* Streak calendar and level progress */}
        <div className="mb-4 grid grid-cols-1 gap-4 md:grid-cols-2">
          <StreakCalendar
            today={today}
            currentStreak={currentStreak}
            longestStreak={longestStreak}
            lastActiveDate={lastActiveDate}
          />

          <Card>
            <h2 className="mb-4 font-display text-[18px] font-semibold text-text">Level progress</h2>
            <div className="mb-2 flex justify-between text-[14px]">
              <span className="font-semibold text-text">Level {xpInfo.level}</span>
              <span className="text-muted">{xpInfo.current} of {xpInfo.needed} XP</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full border border-control"
              role="progressbar"
              aria-label={`Level ${xpInfo.level} progress`}
              aria-valuemin={0}
              aria-valuemax={xpInfo.needed}
              aria-valuenow={xpInfo.current}
            >
              <div className="h-full bg-text" style={{ width: `${xpPct}%` }} />
            </div>
            <p className="mt-2 text-[13px] text-muted">
              {xpInfo.needed - xpInfo.current} XP to level {xpInfo.level + 1}
            </p>
          </Card>
        </div>

        {/* Recent activity */}
        {attempts.length > 0 ? (
          <Card>
            <h2 className="mb-2 font-display text-[18px] font-semibold text-text">Recent activity</h2>
            <ul>
              {attempts.map(attempt => (
                <li key={attempt.id} className="flex items-center justify-between gap-3 border-b border-border py-3 last:border-b-0">
                  <div className="flex items-start gap-3">
                    <span className={`mt-0.5 shrink-0 ${attempt.isCorrect ? 'text-success' : 'text-error'}`}>
                      {attempt.isCorrect ? <CheckIcon /> : <CrossIcon />}
                      <span className="sr-only">{attempt.isCorrect ? 'Correct' : 'Not correct'}</span>
                    </span>
                    <div>
                      <p className="text-[15px] text-text">{attempt.title}</p>
                      <p className="text-[13px] text-muted capitalize">
                        {TRACK_LABELS[attempt.track] ?? attempt.track} · {attempt.difficulty}
                      </p>
                    </div>
                  </div>
                  <div className="shrink-0 text-right text-[13px]">
                    {attempt.xpEarned > 0 && <p className="font-semibold text-text">+{attempt.xpEarned} XP</p>}
                    <p className="text-muted">
                      {formatDay(attempt.attemptedOn, { month: 'short', day: 'numeric' })}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </Card>
        ) : (
          <Card className="px-6 py-10 text-center">
            <h2 className="font-display text-[20px] font-semibold text-text">Nothing here yet</h2>
            <p className="mx-auto mt-2 mb-6 max-w-[36ch] text-[15px] text-muted">
              {practice
                ? 'Answer your first Practice question and it shows up here.'
                : 'Your first puzzle takes about a minute. It starts your streak, and a right answer earns XP.'}
            </p>
            <Link href={practice ? '/challenge' : '/today'} className={buttonClass({ size: 'lg' })}>
              {practice ? 'Go to Practice' : "Play today's puzzle"}
            </Link>
          </Card>
        )}
      </main>
    </div>
  )
}
