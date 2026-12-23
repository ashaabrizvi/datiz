import { addDays, dayCount, inStreak } from '@/lib/puzzles/date'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

interface Props {
  /** YYYY-MM-DD on the learner's calendar. */
  today: string
  currentStreak: number
  longestStreak: number
  lastActiveDate: string | null
}

export function StreakCalendar({ today, currentStreak, longestStreak, lastActiveDate }: Props) {
  const days = Array.from({ length: 28 }, (_, i) => {
    const date = addDays(today, i - 27)
    const weekday = new Date(`${date}T12:00:00Z`).getUTCDay()
    return { label: DAYS[(weekday + 6) % 7], isToday: date === today, done: inStreak(date, currentStreak, lastActiveDate) }
  })

  return (
    <div className="rounded-card border border-border bg-card p-5 sm:p-6">
      <div className="mb-4 flex items-start justify-between gap-4">
        <h2 className="font-display text-[18px] font-semibold text-text">Your streak</h2>
        <dl className="flex gap-5 text-right">
          <div>
            <dt className="text-[13px] text-muted">Current</dt>
            <dd className="font-display text-[22px] font-semibold text-streak">{currentStreak}</dd>
          </div>
          <div>
            <dt className="text-[13px] text-muted">Best</dt>
            <dd className="font-display text-[22px] font-semibold text-text">{longestStreak}</dd>
          </div>
        </dl>
      </div>
      <ol className="grid w-fit grid-cols-7 gap-1.5" aria-label="Last 28 days">
        {days.map((day, i) => (
          <li
            key={i}
            className={`flex h-8 w-8 items-center justify-center rounded-md font-mono text-[11px] font-semibold ${
              day.done ? 'bg-streak text-card' : 'border border-control text-muted'
            } ${day.isToday ? 'outline-2 outline-offset-2 outline-text' : ''}`}
          >
            <span aria-hidden="true">{day.label}</span>
            <span className="sr-only">{day.isToday ? 'Today' : `${dayCount(27 - i)} ago`}{day.done ? ', done' : ''}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
