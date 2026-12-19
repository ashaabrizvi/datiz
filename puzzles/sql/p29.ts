import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 29,
  publishDate: '2027-01-29',
  difficulty: 'medium',
  bugType: 'distinct_hides_problem',
  status: 'draft',
  title: 'Revenue from dispatched orders',
  prompt:
    'The flower delivery shop wants revenue per customer from orders that have gone out for delivery at least once. Each row in deliveries is one attempt, whatever its status, and an order can have several. The AI wrote this query.',
  tables: [
    { name: 'orders', columns: ['order_id', 'customer_id', 'amount'] },
    { name: 'deliveries', columns: ['delivery_id', 'order_id', 'status'] },
  ],
  aiQuery: `SELECT o.customer_id,
       SUM(DISTINCT o.amount) AS revenue
FROM   orders o
JOIN   deliveries d ON d.order_id = o.order_id
GROUP BY o.customer_id;`,
  options: [
    {
      id: 'a',
      text: 'DISTINCT is not needed; the join returns one row per order anyway.',
      sql: `SELECT o.customer_id, SUM(o.amount) AS revenue FROM orders o
JOIN deliveries d ON d.order_id = o.order_id
GROUP BY o.customer_id;`,
    },
    {
      id: 'b',
      text: 'SUM(DISTINCT) merges separate orders with the same amount.',
      correct: true,
    },
    {
      id: 'c',
      text: "It should keep only deliveries with status 'delivered' before summing.",
      sql: `SELECT o.customer_id, SUM(DISTINCT o.amount) AS revenue FROM orders o
JOIN deliveries d ON d.order_id = o.order_id
WHERE d.status = 'delivered'
GROUP BY o.customer_id;`,
    },
    {
      id: 'd',
      text: 'Nothing. DISTINCT removes the copies made by the delivery join.',
    },
  ],
  explanation:
    'The join repeats an order once per delivery attempt, and SUM(DISTINCT) hides that. But DISTINCT works on amounts, not orders, so two different orders of the same value for one customer count once. Checking for a delivery with EXISTS keeps one row per order and a plain SUM.',
  fixedQuery: `SELECT o.customer_id,
       SUM(o.amount) AS revenue
FROM   orders o
WHERE  EXISTS (
  SELECT 1 FROM deliveries d WHERE d.order_id = o.order_id
)
GROUP BY o.customer_id;`,
  whyAi:
    'When a model sees totals inflated by a join, adding DISTINCT is the quickest patch, and it often looks right on small test data. The model does not ask whether two real rows can share the same value.',
  setup: `CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, amount INTEGER);
INSERT INTO orders VALUES
  (1, 10, 25),
  (2, 10, 25),
  (3, 10, 40),
  (4, 11, 30),
  (5, 11, 15),
  (6, 12, 50),
  (7, 12, 20);
CREATE TABLE deliveries (delivery_id INTEGER, order_id INTEGER, status TEXT);
INSERT INTO deliveries VALUES
  (1, 1, 'failed'),
  (2, 1, 'delivered'),
  (3, 2, 'delivered'),
  (4, 3, 'delivered'),
  (5, 4, 'failed'),
  (6, 4, 'delivered'),
  (7, 5, 'delivered'),
  (8, 6, 'out');`,
  expected: {
    rows: [
      [10, 90],
      [11, 45],
      [12, 50],
    ],
  },
}

export default puzzle
