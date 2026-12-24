// Daily "Spot the bug" puzzle types. PuzzleSource is the full record kept in the
// repo. Only PublicPuzzle ever reaches the browser before the learner answers.

export type Difficulty = 'easy' | 'medium' | 'hard'
export type PuzzleStatus = 'draft' | 'approved'
export type OptionId = 'a' | 'b' | 'c' | 'd'
export const OPTION_IDS: readonly OptionId[] = ['a', 'b', 'c', 'd']

export const BUG_TYPES = [
  'or_without_parentheses',
  'join_fanout_double_count',
  'not_in_with_nulls',
  'count_star_vs_distinct',
  'left_join_made_inner',
  'date_boundary_off_by_one',
  'where_vs_having',
  'integer_division',
  'timezone_cutoff',
  'average_of_averages',
  'window_frame_default',
  'order_by_ties_limit',
  'distinct_hides_problem',
  'wrong_group_by_column',
  'null_not_equal',
  'null_arithmetic',
  // Added for February 2027 so puzzles stay varied. A few more get added each month.
  'union_vs_union_all',
  'case_without_else',
  'rank_vs_row_number',
  'running_total_no_partition',
  'like_wildcard_too_wide',
  'between_with_timestamps',
  'round_before_sum',
  'numbers_stored_as_text',
  // Added for March 2027.
  'max_from_different_rows',
  'pairs_counted_twice',
  'in_means_any_not_all',
  'exists_not_correlated',
  'month_without_year',
  'limit_applied_too_early',
  'lag_skips_missing_days',
  'case_branch_order',
] as const
export type BugType = (typeof BUG_TYPES)[number]

export interface PuzzleTable {
  name: string
  columns: string[]
}

export interface PuzzleOption {
  id: OptionId
  text: string
  /** Exactly one option per puzzle is correct. Its query is the fixedQuery. */
  correct?: true
  /**
   * Verification only. The query this option implies if you acted on it.
   * Leave out for options that say the query is fine as it is; those run the AI query.
   */
  sql?: string
}

export type Cell = string | number | null

export interface PuzzleSource {
  number: number
  /** YYYY-MM-DD. The puzzle can be served from this local date on. */
  publishDate: string
  difficulty: Difficulty
  bugType: BugType
  status: PuzzleStatus
  /** Neutral title. Must not name the bug. */
  title: string
  /** The business request, one or two sentences. */
  prompt: string
  tables: PuzzleTable[]
  aiQuery: string
  options: [PuzzleOption, PuzzleOption, PuzzleOption, PuzzleOption]
  /** What the bug is. */
  explanation: string
  fixedQuery: string
  /** Why an AI model tends to make this mistake. */
  whyAi: string
  /** Verification only: CREATE TABLE and INSERT statements for the sample data. */
  setup: string
  /** Verification only: the right answer to the business request on the sample data. */
  expected: { rows: Cell[][]; ordered?: boolean }
}

/** What the app stores and grades with. The database row id is set when it came from Supabase. */
export type StoredPuzzle = Omit<PuzzleSource, 'setup' | 'expected'> & { id?: string }

/** Safe to send before answering: no answer key, no explanation. */
export interface PublicPuzzle {
  number: number
  publishDate: string
  difficulty: Difficulty
  title: string
  prompt: string
  tables: PuzzleTable[]
  aiQuery: string
  options: { id: OptionId; text: string }[]
}

/** Sent only after the learner has answered. */
export interface PuzzleReveal {
  correctOption: OptionId
  explanation: string
  fixedQuery: string
  whyAi: string
}

export interface AnswerResult extends PuzzleReveal {
  number: number
  selected: OptionId
  correct: boolean
  /** Signed in: from the database. Anonymous: null, the browser keeps its own. */
  streak: number | null
  alreadyAnswered: boolean
  signedIn: boolean
  /** Answered on another day than the puzzle's own. Never changes a streak. */
  late?: boolean
}

/** One line in the list of past puzzles. The title never names the bug. */
export interface PastPuzzle {
  number: number
  title: string
  difficulty: Difficulty
  publishDate: string
}

export function toPublic(p: StoredPuzzle): PublicPuzzle {
  return {
    number: p.number,
    publishDate: p.publishDate,
    difficulty: p.difficulty,
    title: p.title,
    prompt: p.prompt,
    tables: p.tables,
    aiQuery: p.aiQuery,
    options: p.options.map(o => ({ id: o.id, text: o.text })),
  }
}

export function toReveal(p: Pick<StoredPuzzle, 'options' | 'explanation' | 'fixedQuery' | 'whyAi'>): PuzzleReveal {
  return {
    correctOption: p.options.find(o => o.correct)!.id,
    explanation: p.explanation,
    fixedQuery: p.fixedQuery,
    whyAi: p.whyAi,
  }
}
