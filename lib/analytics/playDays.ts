// Counts returning players without knowing who they are. The browser keeps its first and last
// playing day and how many days it has played. Only those dates and the count are added to the
// answer event, never a lasting id.
// Used by docs/METRICS.md. It works the same signed in or not, so nobody is counted twice when
// they create an account.
import { addDays } from '@/lib/puzzles/date'

const KEY = 'datiz_play_days_v1'
const DATE = /^\d{4}-\d{2}-\d{2}$/

/** Coming back this many days after the first one, or sooner, counts as returning. */
export const RETURN_DAYS = 7

interface PlayDays {
  first: string
  last: string
  days: number
}

export type PlayDayProps = { day: string; first_day: string; play_day: number; back_in_week: boolean }

function browserStorage(): Storage | null {
  try {
    return window.localStorage
  } catch {
    return null
  }
}

function parse(raw: string | null): PlayDays | null {
  try {
    const v = raw ? JSON.parse(raw) : null
    return v && DATE.test(v.first) && DATE.test(v.last) && Number.isInteger(v.days) && v.days > 0 ? v : null
  } catch {
    return null
  }
}

/**
 * Call after each answer with the learner's own date. Returns what to send with the first answer
 * of a day, so each player counts once a day. Null for later answers that day, and when the
 * browser blocks storage.
 */
export function recordPlayDay(today: string, storage: Storage | null = browserStorage()): PlayDayProps | null {
  try {
    if (!storage) return null
    const before = parse(storage.getItem(KEY))
    // Not after the last day: a second answer today, or the traveller's date went back a day.
    if (before && today <= before.last) return null
    const now: PlayDays = { first: before?.first ?? today, last: today, days: (before?.days ?? 0) + 1 }
    storage.setItem(KEY, JSON.stringify(now))
    return {
      day: today,
      first_day: now.first,
      play_day: now.days,
      back_in_week: now.days > 1 && today <= addDays(now.first, RETURN_DAYS),
    }
  } catch {
    return null
  }
}
