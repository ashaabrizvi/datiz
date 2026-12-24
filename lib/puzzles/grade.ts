import type { AnswerResult, OptionId, PuzzleSource, StoredPuzzle } from './types'
import { OPTION_IDS, toReveal } from './types'
import { localDate, servableUntil } from './date'

/** Deterministic check against the stored key. No model is involved. */
export function grade(p: Pick<PuzzleSource, 'options'>, selected: OptionId): boolean {
  return p.options.some(o => o.id === selected && o.correct === true)
}

export function optionIndex(id: OptionId): number {
  return OPTION_IDS.indexOf(id)
}

/** Only approved puzzles whose date has come for this learner may be served or graded. */
export function isServable(p: Pick<PuzzleSource, 'status' | 'publishDate'>, now: Date, tz: string | null | undefined): boolean {
  return p.status === 'approved' && p.publishDate <= servableUntil(now, tz)
}

export interface RecordOutcome {
  /** The scored pick. On a repeat this is the first answer, not the new one. */
  selected: OptionId
  correct: boolean
  streak: number | null
  alreadyAnswered: boolean
}

export interface AnswerDeps {
  getPuzzle(number: number): Promise<StoredPuzzle | null>
  /** Signed in only. Records through record_attempt; returns null when the learner is anonymous. */
  record(p: StoredPuzzle, selected: OptionId, tz: string): Promise<RecordOutcome | null>
}

export type AnswerError = 'not_found' | 'not_available'

/**
 * Grades an answer on the server. Signed in learners are recorded once per
 * puzzle by the database; anonymous learners just get the result.
 */
export async function answerPuzzle(
  deps: AnswerDeps,
  input: { number: number; selected: OptionId; tz: string },
  now: Date = new Date(),
): Promise<AnswerResult | { error: AnswerError }> {
  const p = await deps.getPuzzle(input.number)
  if (!p) return { error: 'not_found' }
  if (!isServable(p, now, input.tz)) return { error: 'not_available' }

  const correct = grade(p, input.selected)
  const recorded = await deps.record(p, input.selected, input.tz)
  return {
    number: p.number,
    // A repeat answer reports the first, scored result.
    selected: recorded ? recorded.selected : input.selected,
    correct: recorded ? recorded.correct : correct,
    streak: recorded ? recorded.streak : null,
    alreadyAnswered: recorded ? recorded.alreadyAnswered : false,
    signedIn: recorded !== null,
    late: p.publishDate !== localDate(now, input.tz),
    ...toReveal(p),
  }
}
