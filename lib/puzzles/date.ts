// Which puzzle a learner sees. Same rule as streaks in record_attempt(): the
// learner's IANA time zone decides the date, and an unknown zone falls back to UTC.

const DAY_MS = 86_400_000

export function isValidTimeZone(tz: unknown): tz is string {
  if (typeof tz !== 'string' || tz.length === 0 || tz.length > 64) return false
  try {
    new Intl.DateTimeFormat('en-US', { timeZone: tz })
    return true
  } catch {
    return false
  }
}

/** YYYY-MM-DD in the given zone. */
export function localDate(now: Date, tz: string | null | undefined): string {
  const zone = isValidTimeZone(tz) ? tz : 'UTC'
  // en-CA formats as YYYY-MM-DD.
  return new Intl.DateTimeFormat('en-CA', { timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit' }).format(now)
}

export function addDays(date: string, days: number): string {
  const t = Date.parse(`${date}T00:00:00Z`) + days * DAY_MS
  return new Date(t).toISOString().slice(0, 10)
}

/**
 * The latest publish_date a learner may be served. Their local date, but never
 * more than one day ahead of UTC, matching the database policy.
 */
export function servableUntil(now: Date, tz: string | null | undefined): string {
  const local = localDate(now, tz)
  const cap = addDays(now.toISOString().slice(0, 10), 1)
  return local < cap ? local : cap
}

/**
 * The streak to show today. The database only updates a streak when the learner
 * answers, so after a missed day the stored number is out of date and counts as 0.
 */
export function liveStreak(stored: number | null | undefined, lastActive: string | null | undefined, today: string): number {
  if (!stored || !lastActive) return 0
  return lastActive >= addDays(today, -1) ? stored : 0
}

/** True when a date is one of the days that make up the streak ending on lastActive. */
export function inStreak(date: string, streak: number, lastActive: string | null): boolean {
  return streak > 0 && lastActive !== null && date <= lastActive && date > addDays(lastActive, -streak)
}

export interface Dated {
  publishDate: string
}

/**
 * Picks the puzzle for a date from approved puzzles. Today's if there is one,
 * otherwise the most recent earlier one, flagged so the page can say so.
 */
export function pickForDate<T extends Dated>(puzzles: T[], date: string): { puzzle: T; isToday: boolean } | null {
  let best: T | null = null
  for (const p of puzzles) {
    if (p.publishDate <= date && (!best || p.publishDate > best.publishDate)) best = p
  }
  return best ? { puzzle: best, isToday: best.publishDate === date } : null
}

/** How many past days stay playable. */
export const ARCHIVE_DAYS = 7

/** True for the last 7 days before today. Never true for today or a future date. */
export function inArchive(publishDate: string, today: string): boolean {
  return publishDate < today && publishDate >= addDays(today, -ARCHIVE_DAYS)
}

/**
 * True once a puzzle's own day has ended everywhere, which is 12:00 UTC the day
 * after. Only then may its answer be on a public page.
 */
export function isAnswerPublic(publishDate: string, now: Date): boolean {
  return publishDate < answersPublicBefore(now)
}

/** Answers to puzzles dated before this day are public. The date it is now in the last time zone, UTC-12. */
export function answersPublicBefore(now: Date): string {
  return new Date(now.getTime() - DAY_MS / 2).toISOString().slice(0, 10)
}

/** Milliseconds until the next local midnight, for the "come back tomorrow" countdown. */
export function msUntilLocalMidnight(now: Date): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1)
  return Math.max(0, next.getTime() - now.getTime())
}

export function formatCountdown(ms: number): string {
  const total = Math.floor(ms / 1000)
  const h = Math.floor(total / 3600)
  const m = Math.floor((total % 3600) / 60)
  const s = total % 60
  return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
}

/** "1 day", "2 days". */
export function dayCount(n: number): string {
  return `${n} ${n === 1 ? 'day' : 'days'}`
}
