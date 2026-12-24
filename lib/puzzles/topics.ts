import type { BugType, StoredPuzzle } from './types'

/**
 * What each kind of bug is about, for the title of a public answer page. A topic,
 * not a verdict: one bug type can cover opposite mistakes, so each label must be
 * true for every puzzle of its type. It gives the answer away, so never show it
 * on a puzzle that can still be played.
 */
export const BUG_TOPICS: Record<BugType, string> = {
  or_without_parentheses: 'AND and OR without parentheses',
  join_fanout_double_count: 'Double counting after a JOIN',
  not_in_with_nulls: 'NOT IN with NULL values',
  count_star_vs_distinct: 'COUNT(*) or COUNT(DISTINCT)',
  left_join_made_inner: 'A WHERE filter that undoes a LEFT JOIN',
  date_boundary_off_by_one: 'First and last days in a date range',
  where_vs_having: 'WHERE or HAVING',
  integer_division: 'Integer division that drops the decimals',
  timezone_cutoff: 'Local days and UTC timestamps',
  average_of_averages: 'An average of averages',
  window_frame_default: 'The default frame in a window function',
  order_by_ties_limit: 'Ties with ORDER BY and LIMIT',
  distinct_hides_problem: 'DISTINCT that merges separate rows',
  wrong_group_by_column: 'Wrong columns in GROUP BY',
  null_not_equal: 'Not equal (<>) with NULL values',
  null_arithmetic: 'Arithmetic with NULL values',
  union_vs_union_all: 'UNION or UNION ALL',
  case_without_else: 'CASE without ELSE',
  rank_vs_row_number: 'RANK or ROW_NUMBER',
  running_total_no_partition: 'Window functions without PARTITION BY',
  like_wildcard_too_wide: 'A LIKE pattern that matches too much',
  between_with_timestamps: 'BETWEEN with dates and times',
  round_before_sum: 'Rounding before adding up',
  numbers_stored_as_text: 'Numbers stored as text',
  max_from_different_rows: 'MAX values from different rows',
  pairs_counted_twice: 'Pairs counted twice in a self join',
  in_means_any_not_all: 'IN means any, not all',
  exists_not_correlated: 'EXISTS not linked to the outer query',
  month_without_year: 'Grouping by month without the year',
  limit_applied_too_early: 'LIMIT applied too early',
  lag_skips_missing_days: 'LAG when days are missing',
  case_branch_order: 'The order of CASE conditions',
}

export function rightOption(p: Pick<StoredPuzzle, 'options'>): string {
  return p.options.find(o => o.correct)!.text
}

/** The search description of an answer page: the bug first, then as many whole sentences as fit. */
export function answerDescription(p: Pick<StoredPuzzle, 'options' | 'explanation'>, max = 155): string {
  const text = `An AI wrote this SQL query. The bug: ${rightOption(p)} ${p.explanation}`
  let out = ''
  for (const s of text.split(/(?<=[.!?])\s+/)) {
    const next = out ? `${out} ${s}` : s
    if (next.length > max) break
    out = next
  }
  return out
}
