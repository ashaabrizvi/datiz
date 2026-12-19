import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 22,
  publishDate: '2027-01-22',
  difficulty: 'medium',
  bugType: 'null_arithmetic',
  status: 'draft',
  title: 'Total billed per plant shop customer',
  prompt:
    'The plant shop wants the total billed per customer: item price plus shipping. Orders picked up in store have shipping_fee left empty (NULL). The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'customer_id', 'price', 'shipping_fee'] }],
  aiQuery: `SELECT customer_id,
       SUM(price + shipping_fee) AS total_billed
FROM   orders
GROUP BY customer_id;`,
  options: [
    {
      id: 'a',
      text: 'Pickup orders should be filtered out with WHERE shipping_fee IS NOT NULL.',
      sql: `SELECT customer_id, SUM(price + shipping_fee) AS total_billed FROM orders
WHERE shipping_fee IS NOT NULL
GROUP BY customer_id;`,
    },
    {
      id: 'b',
      text: 'It needs SUM(price) + SUM(shipping_fee), as SUM should not take an expression.',
      sql: `SELECT customer_id, SUM(price) + SUM(shipping_fee) AS total_billed FROM orders
GROUP BY customer_id;`,
    },
    {
      id: 'c',
      text: 'price + shipping_fee is NULL when the fee is NULL, so SUM skips the whole order, price and all.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. SUM skips NULLs, so a missing fee simply counts as zero.',
    },
  ],
  explanation:
    'Any arithmetic with NULL gives NULL, so price + shipping_fee is NULL for every pickup order. SUM then ignores those rows entirely, dropping the item price too. A customer with only pickup orders gets NULL instead of a total. Wrapping the fee in COALESCE(shipping_fee, 0) keeps the price in the sum.',
  fixedQuery: `SELECT customer_id,
       SUM(price + COALESCE(shipping_fee, 0)) AS total_billed
FROM   orders
GROUP BY customer_id;`,
  whyAi:
    'Models know that SUM skips NULLs and assume that makes the expression safe. They miss that the NULL is created inside the row, before SUM ever sees it.',
  setup: `CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, price INTEGER, shipping_fee INTEGER);
INSERT INTO orders VALUES
  (1, 1, 40, 5),
  (2, 1, 25, NULL),
  (3, 2, 60, 8),
  (4, 2, 30, NULL),
  (5, 3, 15, NULL),
  (6, 4, 50, 6),
  (7, 4, 20, 4);`,
  expected: {
    rows: [
      [1, 70],
      [2, 98],
      [3, 15],
      [4, 80],
    ],
  },
}

export default puzzle
