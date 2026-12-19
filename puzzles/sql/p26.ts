import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 26,
  publishDate: '2027-01-26',
  difficulty: 'medium',
  bugType: 'average_of_averages',
  status: 'draft',
  title: 'Average order value for the bakery chain',
  prompt:
    'The bakery chain wants its average order value across all orders in all stores, rounded to 2 decimals. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'store', 'amount'] }],
  aiQuery: `WITH per_store AS (
  SELECT store,
         AVG(amount) AS avg_amount
  FROM   orders
  GROUP BY store
)
SELECT ROUND(AVG(avg_amount), 2) AS avg_order_value
FROM   per_store;`,
  options: [
    {
      id: 'a',
      text: 'It averages store averages, so a store with one order weighs as much as one with four.',
      correct: true,
    },
    {
      id: 'b',
      text: 'AVG should be SUM(amount) / COUNT(*) in the CTE, since AVG skips NULL amounts.',
      sql: `WITH per_store AS (
  SELECT store, SUM(amount) / COUNT(*) AS avg_amount FROM orders GROUP BY store
)
SELECT ROUND(AVG(avg_amount), 2) AS avg_order_value FROM per_store;`,
    },
    {
      id: 'c',
      text: 'ROUND should use 0 places, as every order amount is a whole number.',
      sql: `WITH per_store AS (
  SELECT store, AVG(amount) AS avg_amount FROM orders GROUP BY store
)
SELECT ROUND(AVG(avg_amount), 0) AS avg_order_value FROM per_store;`,
    },
    {
      id: 'd',
      text: 'Nothing. Grouping by store first keeps each store weighted fairly.',
    },
  ],
  explanation:
    'The outer AVG gives each store one vote, no matter how many orders it had. A store with a single large order pulls the result as hard as a store with many orders. The chain wide average order value is total revenue over total orders, which is AVG(amount) over the raw rows.',
  fixedQuery: `SELECT ROUND(AVG(amount), 2) AS avg_order_value
FROM   orders;`,
  whyAi:
    'Models like to build answers in steps, and a per store CTE looks tidy and reusable. Averaging those results again feels natural, but it silently changes the weighting.',
  setup: `CREATE TABLE orders (order_id INTEGER, store TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 'North', 10),
  (2, 'North', 20),
  (3, 'North', 30),
  (4, 'North', 20),
  (5, 'East', 12),
  (6, 'East', 18),
  (7, 'South', 30);`,
  expected: {
    rows: [[20]],
  },
}

export default puzzle
