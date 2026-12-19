import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 2,
  publishDate: '2027-01-02',
  difficulty: 'easy',
  bugType: 'count_star_vs_distinct',
  status: 'draft',
  title: 'November shoppers per store',
  prompt:
    'The plant shop wants the number of different customers who placed an order at each store in November 2026. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'store', 'customer_id', 'order_date', 'amount'] }],
  aiQuery: `SELECT store,
       COUNT(*) AS customers
FROM   orders
WHERE  order_date >= '2026-11-01'
  AND  order_date <  '2026-12-01'
GROUP BY store;`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be COUNT(customer_id), so rows without a customer are skipped.',
      sql: `SELECT store, COUNT(customer_id) AS customers FROM orders
WHERE order_date >= '2026-11-01' AND order_date < '2026-12-01'
GROUP BY store;`,
    },
    {
      id: 'b',
      text: 'GROUP BY should use customer_id, since the request is about customers.',
      sql: `SELECT customer_id, COUNT(*) AS customers FROM orders
WHERE order_date >= '2026-11-01' AND order_date < '2026-12-01'
GROUP BY customer_id;`,
    },
    {
      id: 'c',
      text: 'COUNT(*) counts orders, so a customer with two orders is counted twice.',
      correct: true,
    },
    {
      id: 'd',
      text: "The end bound should be '2026-11-30', since November has 30 days.",
      sql: `SELECT store, COUNT(*) AS customers FROM orders
WHERE order_date >= '2026-11-01' AND order_date < '2026-11-30'
GROUP BY store;`,
    },
  ],
  explanation:
    'COUNT(*) counts every order row in the group, not every person. A customer who ordered twice at the same store adds two to the total. COUNT(DISTINCT customer_id) counts each customer once per store.',
  fixedQuery: `SELECT store,
       COUNT(DISTINCT customer_id) AS customers
FROM   orders
WHERE  order_date >= '2026-11-01'
  AND  order_date <  '2026-12-01'
GROUP BY store;`,
  whyAi:
    'COUNT(*) is the most common counting pattern in the code models learn from, so it comes out by default. The word "customers" in the alias makes the query look right even though it counts orders.',
  setup: `CREATE TABLE orders (order_id INTEGER, store TEXT, customer_id INTEGER, order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 'North', 101, '2026-11-02', 35),
  (2, 'North', 101, '2026-11-15', 20),
  (3, 'North', 102, '2026-11-20', 48),
  (4, 'South', 201, '2026-11-05', 15),
  (5, 'South', 202, '2026-11-06', 60),
  (6, 'South', 202, '2026-11-28', 22),
  (7, 'South', 203, '2026-10-30', 40),
  (8, 'North', 103, '2026-12-01', 18),
  (9, 'South', 204, '2026-11-30', 27);`,
  expected: {
    rows: [
      ['North', 2],
      ['South', 3],
    ],
  },
}

export default puzzle
