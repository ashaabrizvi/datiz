import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 56,
  publishDate: '2027-02-26',
  difficulty: 'medium',
  bugType: 'case_without_else',
  status: 'draft',
  title: 'Value of delivered orders',
  prompt:
    'A hardware store wants the total value of orders that were delivered rather than picked up in store. Every order has one fulfilment value: pickup, van, courier or parcel. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'customer_id', 'fulfilment', 'amount'] }],
  aiQuery: `WITH flagged AS (
  SELECT order_id,
         amount,
         CASE WHEN fulfilment = 'pickup' THEN 'yes'
              WHEN fulfilment IN ('van', 'courier') THEN 'no'
         END AS in_store
  FROM   orders
)
SELECT SUM(amount) AS delivered_value
FROM   flagged
WHERE  in_store = 'no';`,
  options: [
    {
      id: 'a',
      text: "Nothing. Every order is in store or delivered, so the flag covers all.",
    },
    {
      id: 'b',
      text: "The filter should be in_store <> 'yes', so every delivered order is kept.",
      sql: `WITH flagged AS (
  SELECT order_id, amount,
         CASE WHEN fulfilment = 'pickup' THEN 'yes'
              WHEN fulfilment IN ('van', 'courier') THEN 'no'
         END AS in_store
  FROM orders
)
SELECT SUM(amount) AS delivered_value FROM flagged WHERE in_store <> 'yes';`,
    },
    {
      id: 'c',
      text: 'The CASE has no ELSE, so parcel orders get NULL and the filter drops them.',
      correct: true,
    },
    {
      id: 'd',
      text: 'The CTE should GROUP BY order_id, or an order can be summed twice.',
      sql: `WITH flagged AS (
  SELECT order_id, amount,
         CASE WHEN fulfilment = 'pickup' THEN 'yes'
              WHEN fulfilment IN ('van', 'courier') THEN 'no'
         END AS in_store
  FROM orders
  GROUP BY order_id, amount, fulfilment
)
SELECT SUM(amount) AS delivered_value FROM flagged WHERE in_store = 'no';`,
    },
  ],
  explanation:
    "A CASE with no ELSE returns NULL for any value it does not list. The flag names van and courier but not parcel, so parcel orders get NULL. NULL = 'no' is not true, and neither is NULL <> 'yes', so those orders drop out of the total. Adding ELSE 'no' gives every order a flag.",
  fixedQuery: `WITH flagged AS (
  SELECT order_id,
         amount,
         CASE WHEN fulfilment = 'pickup' THEN 'yes'
              WHEN fulfilment IN ('van', 'courier') THEN 'no'
              ELSE 'no'
         END AS in_store
  FROM   orders
)
SELECT SUM(amount) AS delivered_value
FROM   flagged
WHERE  in_store = 'no';`,
  whyAi:
    'Models often list the cases they have seen in examples and stop there. A missing ELSE raises no error, so the gap only shows as a total that is quietly too low.',
  setup: `CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, fulfilment TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 1, 'pickup', 40),
  (2, 2, 'van', 120),
  (3, 3, 'courier', 35),
  (4, 1, 'parcel', 25),
  (5, 4, 'parcel', 18),
  (6, 5, 'van', 90),
  (7, 2, 'pickup', 60);`,
  expected: {
    rows: [[288]],
  },
}

export default puzzle
