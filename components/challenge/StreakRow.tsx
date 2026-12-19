'use client'
import { useSyncExternalStore } from 'react'

const DAY_NAMES = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
const noop = () => () => {}

function localDateKey(d: Date) {
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`
}

/** Monday to Sunday of the current local week, with done/today flags. */
function buildWeek(activeTimestamps: string[], doneToday: boolean) {
  const now = new Date()
  const monday = new Date(now)
  monday.setDate(now.getDate() - ((now.getDay() + 6) % 7))
  const done = new Set(activeTimestamps.map(t => localDateKey(new Date(t))))
  const todayKey = localDateKey(now)
  if (doneToday) done.add(todayKey)
  return DAY_NAMES.map((name, i) => {
    const d = new Date(monday)
    d.setDate(monday.getDate() + i)
    const key = localDateKey(d)
    return { name, isToday: key === todayKey, done: done.has(key) }
  })
}

interface Props {
  streak: number
  activeTimestamps: string[]
  doneToday: boolean
  /** Changes when the streak goes up, to replay the small pulse. */
  pulseKey?: number
}

export function StreakRow({ streak, activeTimestamps, doneToday, pulseKey = 0 }: Props) {
  // The week depends on the learner's local date, so it renders after hydration.
  const ready = useSyncExternalStore(noop, () => true, () => false)
  const week = ready ? buildWeek(activeTimestamps, doneToday) : null

  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <p className="text-[15px] text-text">
        {streak > 0 ? (
          <>
            <span key={pulseKey} className={`inline-block font-semibold text-streak ${pulseKey ? 'anim-pulse' : ''}`}>
              {streak}-day
            </span>{' '}
            streak. Steady wins.
          </>
        ) : (
          'Day 1 starts today.'
        )}
      </p>

      <ol className="flex items-end gap-2.5" aria-label="This week">
        {(week ?? DAY_NAMES.map(name => ({ name, isToday: false, done: false }))).map(day => (
          <li key={day.name} className="flex flex-col items-center gap-1">
            <span
              className={`flex h-5 w-5 items-center justify-center rounded-full ${day.done ? 'bg-streak text-card' : 'border border-control'} ${day.isToday ? 'outline-2 outline-offset-2 outline-text' : ''}`}
            >
              {day.done && (
                <svg width="11" height="11" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M2.5 6.2 5 8.5l4.5-5" />
                </svg>
              )}
            </span>
            <span className={`text-[12px] ${day.isToday ? 'font-bold text-text' : 'text-muted'}`} aria-hidden="true">
              {day.name[0]}
            </span>
            <span className="sr-only">
              {day.name}{day.isToday ? ', today' : ''}{day.done ? ', done' : ''}
            </span>
          </li>
        ))}
      </ol>
    </div>
  )
}
