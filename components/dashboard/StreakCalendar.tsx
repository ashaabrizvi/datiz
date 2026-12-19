'use client'

const DAYS = ['M', 'T', 'W', 'T', 'F', 'S', 'S']

interface Props {
  currentStreak: number
  longestStreak: number
  lastActiveDate: string | null
}

export function StreakCalendar({ currentStreak, longestStreak, lastActiveDate }: Props) {
  const today = new Date()
  const todayStr = today.toISOString().split('T')[0]

  const days = Array.from({ length: 28 }, (_, i) => {
    const d = new Date(today)
    d.setDate(d.getDate() - (27 - i))
    const dateStr = d.toISOString().split('T')[0]
    const isToday = dateStr === todayStr
    const isPast = dateStr < todayStr

    let done = false
    if (lastActiveDate && isPast) {
      const diff = (new Date(todayStr).getTime() - new Date(dateStr).getTime()) / 86400000
      done = diff <= currentStreak
    }
    if (lastActiveDate === todayStr && isToday) done = true

    return { label: DAYS[d.getDay() === 0 ? 6 : d.getDay() - 1], isToday, done }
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
            <span className="sr-only">{day.isToday ? 'Today' : `${27 - i} days ago`}{day.done ? ', done' : ''}</span>
          </li>
        ))}
      </ol>
    </div>
  )
}
