import { PRACTICE_LIVE } from './features'
import { isBeforeLaunch } from './launch'

/** Tracks open in Practice. The others have questions, but the home page calls them "coming soon". */
export const PRACTICE_TRACKS: readonly string[] = ['sql']

const EASY_FIRST = ['easy', 'medium', 'hard']

interface Row { id: string; difficulty: string; title: string }
interface Answer { challenge_id: string; is_correct: boolean | null }

/** What to show next: the first unanswered question, easy ones first, and how far the learner is. */
export function practiceState<Q extends Row>(questions: Q[], answers: Answer[]) {
  const byId = new Map(answers.map(a => [a.challenge_id, Boolean(a.is_correct)]))
  const sorted = [...questions].sort(
    (a, b) => EASY_FIRST.indexOf(a.difficulty) - EASY_FIRST.indexOf(b.difficulty) || a.title.localeCompare(b.title),
  )
  const answered = questions.filter(q => byId.has(q.id))
  return {
    next: sorted.find(q => !byId.has(q.id)) ?? null,
    total: questions.length,
    answered: answered.length,
    right: answered.filter(q => byId.get(q.id)).length,
  }
}

/** Until daily puzzles start, Practice is the thing to play, so buttons point there. */
export function practiceFirst(localDate: string): boolean {
  return PRACTICE_LIVE && isBeforeLaunch(localDate)
}

// Tags as they read in the hint.
const TAG_WORDS: Record<string, string> = { cte: 'CTEs', recursive: 'recursion' }

/** "recursion, CTEs and hierarchies" from the stored tags. */
export function hintWords(tags: string[]): string {
  const words = tags.map(t => TAG_WORDS[t] ?? t.replace(/-/g, ' '))
  return words.length < 2 ? words.join('') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`
}
