// Results kept in the browser for learners who are not signed in. Every
// storage access is wrapped: private windows and blocked storage must not
// break play. Nothing here is trusted by the server.
import { addDays } from './date'
import type { AnswerResult } from './types'

const KEY = 'datiz_puzzles_v1'

export interface StoredResult {
  /** The learner's local date when they answered. */
  date: string
  seconds: number | null
  result: AnswerResult
  /** A past puzzle, or one finished after midnight. Does not count for the streak. */
  late?: boolean
}

type Store = Record<string, StoredResult>

function read(storage: Storage | null): Store {
  try {
    const raw = storage?.getItem(KEY)
    const parsed = raw ? JSON.parse(raw) : {}
    return parsed && typeof parsed === 'object' ? parsed : {}
  } catch {
    return {}
  }
}

function defaultStorage(): Storage | null {
  try {
    return typeof window !== 'undefined' ? window.localStorage : null
  } catch {
    return null
  }
}

export function loadResult(number: number, storage: Storage | null = defaultStorage()): StoredResult | null {
  return read(storage)[String(number)] ?? null
}

/** Saves the first answer only. Returns false when storage is unavailable. */
export function saveResult(entry: StoredResult, storage: Storage | null = defaultStorage()): boolean {
  try {
    if (!storage) return false
    const all = read(storage)
    const key = String(entry.result.number)
    if (!all[key]) all[key] = entry
    storage.setItem(KEY, JSON.stringify(all))
    return true
  } catch {
    return false
  }
}

/**
 * Days in a row with a played puzzle, ending today (or yesterday, so the
 * streak is not shown as broken before today's puzzle is played).
 * Same rule as the database: right or wrong, playing counts, late answers do not.
 */
export function localStreak(today: string, storage: Storage | null = defaultStorage()): number {
  const days = new Set(Object.values(read(storage)).filter(r => !r.late).map(r => r.date))
  let day = days.has(today) ? today : addDays(today, -1)
  let n = 0
  while (days.has(day)) {
    n++
    day = addDays(day, -1)
  }
  return n
}

/** Number of correct answers stored, used to show the sign up prompt after the first win. */
export function localWins(storage: Storage | null = defaultStorage()): number {
  return Object.values(read(storage)).filter(r => r.result.correct).length
}

const SIGNUP_FLAG = 'datiz_signup_after_win'

export function markSignupFromWin(): void {
  try {
    window.localStorage.setItem(SIGNUP_FLAG, '1')
  } catch {}
}

/** True once, the first time a signed in learner arrives after signing up from the prompt. */
export function takeSignupFromWin(): boolean {
  try {
    if (window.localStorage.getItem(SIGNUP_FLAG) !== '1') return false
    window.localStorage.removeItem(SIGNUP_FLAG)
    return true
  } catch {
    return false
  }
}
