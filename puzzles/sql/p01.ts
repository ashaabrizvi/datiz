import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 1,
  publishDate: '2027-01-01',
  difficulty: 'easy',
  bugType: 'or_without_parentheses',
  status: 'draft',
  title: 'Revenue from finished orders',
  prompt:
    'Finance wants revenue per customer from orders that are completed or shipped, placed on or after 1 Nov 2026. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'customer_id', 'order_date', 'status', 'amount'] }],
  aiQuery: `SELECT customer_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  status = 'completed'
   OR  status = 'shipped'
  AND  order_date >= '2026-11-01'
GROUP BY customer_id;`,
  options: [
    {
      id: 'a',
      text: "The date check should be > '2026-10-31', since >= on text dates also matches October.",
      sql: `SELECT customer_id, SUM(amount) AS revenue FROM orders
WHERE status = 'completed' OR status = 'shipped' AND order_date > '2026-10-31'
GROUP BY customer_id;`,
    },
    {
      id: 'b',
      text: 'AND binds before OR, so completed orders from any date are counted.',
      correct: true,
    },
    {
      id: 'c',
      text: 'GROUP BY must also list amount, or the SUM is not allowed.',
      sql: `SELECT customer_id, SUM(amount) AS revenue FROM orders
WHERE status = 'completed' OR status = 'shipped' AND order_date >= '2026-11-01'
GROUP BY customer_id, amount;`,
    },
    {
      id: 'd',
      text: 'Nothing. The filter and the grouping both match the request.',
    },
  ],
  explanation:
    'SQL evaluates AND before OR. The WHERE clause reads as: completed on any date, OR shipped on or after 1 Nov. Old completed orders slip in and inflate revenue. Wrapping the two status checks in parentheses, or using IN, applies the date filter to both.',
  fixedQuery: `SELECT customer_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  status IN ('completed', 'shipped')
  AND  order_date >= '2026-11-01'
GROUP BY customer_id;`,
  whyAi:
    'Models write conditions in the order the request lists them. "Completed or shipped, after a date" turns into A OR B AND C, which looks right when read aloud but is grouped differently by SQL.',
  setup: `CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, order_date TEXT, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 10, '2026-10-12', 'completed', 300),
  (2, 10, '2026-11-03', 'completed', 120),
  (3, 11, '2026-11-05', 'shipped', 80),
  (4, 11, '2026-09-30', 'shipped', 50),
  (5, 12, '2026-11-08', 'cancelled', 200),
  (6, 12, '2026-11-09', 'completed', 60),
  (7, 13, '2026-10-02', 'completed', 90);`,
  expected: {
    rows: [
      [10, 120],
      [11, 80],
      [12, 60],
    ],
  },
}

export default puzzle
