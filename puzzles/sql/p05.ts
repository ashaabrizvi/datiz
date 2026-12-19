import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 5,
  publishDate: '2027-01-05',
  difficulty: 'medium',
  bugType: 'average_of_averages',
  status: 'draft',
  title: 'Average order value in November',
  prompt:
    'The coffee roaster wants the average order value across all November 2026 orders from its stores. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'store_id', 'order_date', 'amount'] }],
  aiQuery: `WITH per_store AS (
  SELECT store_id,
         AVG(amount) AS avg_amount
  FROM   orders
  WHERE  order_date >= '2026-11-01'
    AND  order_date <  '2026-12-01'
  GROUP BY store_id
)
SELECT ROUND(AVG(avg_amount), 2) AS avg_order_value
FROM   per_store;`,
  options: [
    {
      id: 'a',
      text: 'AVG(amount) in the CTE should be SUM(amount), since the outer AVG does the averaging.',
      sql: `WITH per_store AS (
  SELECT store_id, SUM(amount) AS avg_amount FROM orders
  WHERE order_date >= '2026-11-01' AND order_date < '2026-12-01'
  GROUP BY store_id
)
SELECT ROUND(AVG(avg_amount), 2) AS avg_order_value FROM per_store;`,
    },
    {
      id: 'b',
      text: 'It averages store averages, so a store with one order weighs as much as a busy one.',
      correct: true,
    },
    {
      id: 'c',
      text: 'The outer query should use SUM(avg_amount), since the CTE has already averaged.',
      sql: `WITH per_store AS (
  SELECT store_id, AVG(amount) AS avg_amount FROM orders
  WHERE order_date >= '2026-11-01' AND order_date < '2026-12-01'
  GROUP BY store_id
)
SELECT ROUND(SUM(avg_amount), 2) AS avg_order_value FROM per_store;`,
    },
    {
      id: 'd',
      text: 'Nothing. The average of the store averages equals the overall average.',
    },
  ],
  explanation:
    'The CTE turns each store into one number, and the outer AVG then gives every store equal weight. A store with one large order counts as much as a store with many small ones. The average order value is total amount divided by number of orders, which is AVG(amount) over all the orders directly.',
  fixedQuery: `SELECT ROUND(AVG(amount), 2) AS avg_order_value
FROM   orders
WHERE  order_date >= '2026-11-01'
  AND  order_date <  '2026-12-01';`,
  whyAi:
    'Models like to break a problem into steps with a CTE, and "per store, then overall" feels like a tidy plan. The two-step version only matches the true average when every store has the same number of orders.',
  setup: `CREATE TABLE orders (order_id INTEGER, store_id INTEGER, order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 1, '2026-11-02', 10),
  (2, 1, '2026-11-09', 20),
  (3, 1, '2026-11-21', 30),
  (4, 2, '2026-11-14', 60),
  (5, 2, '2026-10-30', 90),
  (6, 1, '2026-12-01', 45);`,
  expected: {
    rows: [[30]],
  },
}

export default puzzle
