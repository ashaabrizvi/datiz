// The preview puzzle on /sample. AI Review type: the learner finds
// the flaw in a query an AI wrote. All table and column names are synthetic.

export interface ChoiceOption {
  id: 'a' | 'b' | 'c' | 'd'
  text: string
  /** Shown when this option is picked and it is not the answer: what is off about it. */
  why?: string
}

export const FIRST_CHALLENGE = {
  id: 'preview-refund-rate-001',
  track: 'SQL',
  type: 'AI Review',
  difficulty: 'Easy',
  /** What the learner does. The sample is multiple choice, so the label says so. */
  format: 'Multiple choice',
  // Bug type on purpose not used by any daily puzzle, so the preview gives none of them away.
  prompt:
    'Support wants the refund rate per store for November 2026: refunded orders as a percent of all orders. The AI wrote this query. What is wrong with it?',
  table: {
    name: 'orders',
    columns: ['order_id', 'store_id', 'order_date', 'status'],
  },
  aiQuery: `SELECT store_id,
       100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END)
             / COUNT(*) AS refund_rate
FROM   orders
WHERE  status = 'refunded'
  AND  order_date >= '2026-11-01'
  AND  order_date <  '2026-12-01'
GROUP BY store_id;`,
  options: [
    { id: 'a', text: 'Multiplying by 100.0 turns the rate into a decimal, so it should be 100.', why: '100.0 is on purpose. It makes the division use decimals, so a rate like 12.5 is not rounded down to 12.' },
    { id: 'b', text: 'The WHERE clause keeps only refunded orders, so every store shows 100.' },
    { id: 'c', text: "The date range leaves out orders placed on 30 November.", why: "order_date < '2026-12-01' includes every order on 30 November. It stops at the start of 1 December." },
    { id: 'd', text: 'Nothing. The query is correct.', why: 'It runs without an error, which makes this one easy to miss. Look at which rows are left when COUNT(*) runs.' },
  ] satisfies ChoiceOption[],
  hint: 'Which rows are left by the time COUNT(*) runs?',
  fixedQuery: `SELECT store_id,
       100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END)
             / COUNT(*) AS refund_rate
FROM   orders
WHERE  order_date >= '2026-11-01'
  AND  order_date <  '2026-12-01'
GROUP BY store_id;`,
  explanation:
    'WHERE runs before the counts. Keeping only refunded orders means the top and the bottom of the fraction count the same rows, so every store shows 100, and stores with no refunds drop out. Filter on the date only, and let the CASE pick out the refunds.',
} as const

const ANSWER: ChoiceOption['id'] = 'b'

/** Deterministic answer check. No model is involved in grading. */
export function checkFirstChallenge(optionId: string): boolean {
  return optionId === ANSWER
}
