// The free challenge on the landing page. AI Review type: the learner finds
// the flaw in a query an AI wrote. All table and column names are synthetic.

export interface ChoiceOption {
  id: 'a' | 'b' | 'c' | 'd'
  text: string
  /** Shown when this option is picked and it is not the answer: what is off about it. */
  why?: string
}

export const FIRST_CHALLENGE = {
  id: 'landing-ai-review-001',
  track: 'SQL',
  type: 'AI Review',
  difficulty: 'Easy',
  /** What the learner does. The sample is multiple choice, so the label says so. */
  format: 'Multiple choice',
  prompt:
    'A teammate asked an AI for revenue per customer from completed or shipped orders placed since 1 Nov 2026. The AI wrote this query. What is wrong with it?',
  table: {
    name: 'orders',
    columns: ['order_id', 'customer_id', 'order_date', 'status', 'amount'],
  },
  aiQuery: `SELECT customer_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  status = 'completed'
   OR  status = 'shipped'
  AND  order_date >= DATE '2026-11-01'
GROUP BY customer_id;`,
  options: [
    { id: 'a', text: 'SUM(amount) should be COUNT(amount).', why: 'The ask is revenue, so adding up amount is right. COUNT would give the number of orders.' },
    { id: 'b', text: 'AND is evaluated before OR, so completed orders from any date are counted.' },
    { id: 'c', text: 'GROUP BY must also list amount.', why: 'amount sits inside SUM, so it does not belong in GROUP BY. Adding it would split each customer into many rows.' },
    { id: 'd', text: 'Nothing. The query is correct.', why: 'It runs without an error, which makes this one easy to miss. The WHERE clause lets in rows it should not.' },
  ] satisfies ChoiceOption[],
  hint: 'Look at how the WHERE conditions group together. Which operator binds first?',
  fixedQuery: `SELECT customer_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  status IN ('completed', 'shipped')
  AND  order_date >= DATE '2026-11-01'
GROUP BY customer_id;`,
  explanation:
    'SQL evaluates AND before OR. The AI query reads as: completed (any date) OR (shipped AND recent). Old completed orders slip in and inflate revenue. Using IN, or wrapping the two status checks in parentheses, applies the date filter to both.',
} as const

const ANSWER: ChoiceOption['id'] = 'b'

/** Deterministic answer check. No model is involved in grading. */
export function checkFirstChallenge(optionId: string): boolean {
  return optionId === ANSWER
}
