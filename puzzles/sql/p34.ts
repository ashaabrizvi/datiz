import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 34,
  publishDate: '2027-02-04',
  difficulty: 'hard',
  bugType: 'running_total_no_partition',
  status: 'draft',
  title: 'Customers who earned a free wash',
  prompt:
    "The car wash gives a free wash once a customer's total spend reaches 100. For each customer who has got there, it wants the date of the wash that took their spend to 100 or more. A customer washes at most once a day. The AI wrote this query.",
  tables: [{ name: 'washes', columns: ['wash_id', 'customer_id', 'wash_date', 'amount'] }],
  aiQuery: `WITH running AS (
  SELECT customer_id,
         wash_date,
         SUM(amount) OVER (
           ORDER BY wash_date, wash_id
         ) AS spend_to_date
  FROM   washes
)
SELECT customer_id,
       MIN(wash_date) AS reached_on
FROM   running
WHERE  spend_to_date >= 100
GROUP BY customer_id;`,
  options: [
    {
      id: 'a',
      text: 'The window needs ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW, or same day washes merge.',
      sql: `WITH running AS (
  SELECT customer_id, wash_date,
    SUM(amount) OVER (ORDER BY wash_date, wash_id ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS spend_to_date
  FROM washes
)
SELECT customer_id, MIN(wash_date) AS reached_on FROM running
WHERE spend_to_date >= 100 GROUP BY customer_id;`,
    },
    {
      id: 'b',
      text: 'The running total has no PARTITION BY, so it adds up all customers together.',
      correct: true,
    },
    {
      id: 'c',
      text: 'MIN(wash_date) should be MAX(wash_date), so the latest qualifying wash is shown.',
      sql: `WITH running AS (
  SELECT customer_id, wash_date,
    SUM(amount) OVER (ORDER BY wash_date, wash_id) AS spend_to_date
  FROM washes
)
SELECT customer_id, MAX(wash_date) AS reached_on FROM running
WHERE spend_to_date >= 100 GROUP BY customer_id;`,
    },
    {
      id: 'd',
      text: 'The spend_to_date filter belongs in HAVING, since WHERE cannot filter a window result.',
      sql: `WITH running AS (
  SELECT customer_id, wash_date,
    SUM(amount) OVER (ORDER BY wash_date, wash_id) AS spend_to_date
  FROM washes
)
SELECT customer_id, MIN(wash_date) AS reached_on FROM running
GROUP BY customer_id HAVING MAX(spend_to_date) >= 100;`,
    },
  ],
  explanation:
    "Without PARTITION BY customer_id, the window runs over the whole table in date order, so spend_to_date is the shop's total takings so far, not the customer's own spend. Customers look like they reached 100 far too early, and customers who never spent 100 can appear. Adding PARTITION BY customer_id restarts the running total for each customer.",
  fixedQuery: `WITH running AS (
  SELECT customer_id,
         wash_date,
         SUM(amount) OVER (
           PARTITION BY customer_id
           ORDER BY wash_date, wash_id
         ) AS spend_to_date
  FROM   washes
)
SELECT customer_id,
       MIN(wash_date) AS reached_on
FROM   running
WHERE  spend_to_date >= 100
GROUP BY customer_id;`,
  whyAi:
    'Many running total examples cover a single series, such as daily sales for one shop, where no partition is needed. Models reuse that shape and forget that "per customer" has to appear inside the window, not only in the outer GROUP BY.',
  setup: `CREATE TABLE washes (wash_id INTEGER, customer_id INTEGER, wash_date TEXT, amount INTEGER);
INSERT INTO washes VALUES
  (1, 1, '2026-12-02', 40),
  (2, 2, '2026-12-03', 60),
  (3, 3, '2026-12-05', 30),
  (4, 1, '2026-12-10', 40),
  (5, 2, '2026-12-12', 50),
  (6, 1, '2026-12-20', 30);`,
  expected: {
    rows: [
      [1, '2026-12-20'],
      [2, '2026-12-12'],
    ],
  },
}

export default puzzle
