import { CheckIcon } from '@/components/ui/Icons'

// A static picture of the signed-in progress view, built in HTML so it follows the theme.
// Synthetic numbers only.
const WEEK = [
  { d: 'Monday', done: true },
  { d: 'Tuesday', done: true },
  { d: 'Wednesday', done: true },
  { d: 'Thursday', done: true },
  { d: 'Friday', done: true, today: true },
  { d: 'Saturday', done: false },
  { d: 'Sunday', done: false },
]
const XP = { level: 3, current: 140, needed: 250 }

export function ProgressPreview() {
  return (
    <figure className="mx-auto mt-8 max-w-[520px] rounded-card border border-border bg-card p-5 sm:p-6">
      <figcaption className="mb-4 flex items-center justify-between gap-3">
        <span className="font-display text-[18px] font-semibold text-text">Your week</span>
        <span className="rounded-control border border-control px-2 py-0.5 text-[12px] font-semibold text-muted">Example</span>
      </figcaption>

      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-[15px] text-text">
          <span className="font-semibold text-streak">12-day</span> streak
        </p>
        <ol className="flex gap-2.5" aria-label="Example week">
          {WEEK.map(day => (
            <li key={day.d} className="flex flex-col items-center gap-1">
              <span
                className={`flex h-6 w-6 items-center justify-center rounded-full ${day.done ? 'bg-streak text-card' : 'border border-control'} ${day.today ? 'outline-2 outline-offset-2 outline-text' : ''}`}
              >
                {day.done && <CheckIcon size={13} />}
              </span>
              <span className={`text-[12px] ${day.today ? 'font-bold text-text' : 'text-muted'}`} aria-hidden="true">{day.d[0]}</span>
              <span className="sr-only">{day.d}{day.today ? ', today' : ''}{day.done ? ', done' : ''}</span>
            </li>
          ))}
        </ol>
      </div>

      <div className="mt-5">
        <div className="mb-1.5 flex justify-between text-[14px]">
          <span className="font-semibold text-text">Level {XP.level}</span>
          <span className="text-muted">{XP.current} of {XP.needed} XP</span>
        </div>
        <div
          className="h-2 overflow-hidden rounded-full border border-control"
          role="progressbar"
          aria-label="Example level progress"
          aria-valuemin={0}
          aria-valuemax={XP.needed}
          aria-valuenow={XP.current}
        >
          <div className="h-full bg-text" style={{ width: `${(XP.current / XP.needed) * 100}%` }} />
        </div>
      </div>
    </figure>
  )
}
