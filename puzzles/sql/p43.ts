import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 43,
  publishDate: '2027-02-13',
  difficulty: 'medium',
  bugType: 'join_fanout_double_count',
  status: 'draft',
  title: 'Farm shop sales and delivery fees',
  prompt:
    'A farm shop wants, for each order date, total produce sales and total delivery fees. Each order has one delivery fee and one or more product lines. The AI wrote this query.',
  tables: [
    { name: 'orders', columns: ['order_id', 'order_date', 'delivery_fee'] },
    { name: 'order_lines', columns: ['line_id', 'order_id', 'product', 'amount'] },
  ],
  aiQuery: `SELECT o.order_date,
       SUM(l.amount)       AS produce_sales,
       SUM(o.delivery_fee) AS delivery_fees
FROM   orders o
JOIN   order_lines l ON l.order_id = o.order_id
GROUP BY o.order_date;`,
  options: [
    {
      id: 'a',
      text: 'Free deliveries may hold a NULL fee, which turns the fee total into NULL.',
      sql: `SELECT o.order_date, SUM(l.amount) AS produce_sales, SUM(COALESCE(o.delivery_fee, 0)) AS delivery_fees
FROM orders o JOIN order_lines l ON l.order_id = o.order_id
GROUP BY o.order_date;`,
    },
    {
      id: 'b',
      text: 'The fee sits on the order, so after the join it is added once per line.',
      correct: true,
    },
    {
      id: 'c',
      text: 'It should group by o.order_id, since fees belong to orders, not dates.',
      sql: `SELECT o.order_id, SUM(l.amount) AS produce_sales, SUM(o.delivery_fee) AS delivery_fees
FROM orders o JOIN order_lines l ON l.order_id = o.order_id
GROUP BY o.order_id;`,
    },
    {
      id: 'd',
      text: 'Nothing. The join is on order_id, so each order is matched only once.',
    },
  ],
  explanation:
    'The join returns one row per product line, and every line carries its order\'s delivery fee. An order with four lines has its fee added four times, so delivery fees come out too high. Produce sales are fine. Total the lines per order first, then join that to orders so each fee is counted once.',
  fixedQuery: `WITH line_totals AS (
  SELECT order_id, SUM(amount) AS produce
  FROM   order_lines
  GROUP BY order_id
)
SELECT o.order_date,
       SUM(t.produce)      AS produce_sales,
       SUM(o.delivery_fee) AS delivery_fees
FROM   orders o
JOIN   line_totals t ON t.order_id = o.order_id
GROUP BY o.order_date;`,
  whyAi:
    'Models join the tables the request mentions and sum each column where it lives. They rarely stop to ask what one row of the joined result stands for, so an order level value gets summed at line level.',
  setup: `CREATE TABLE orders (order_id INTEGER, order_date TEXT, delivery_fee INTEGER);
CREATE TABLE order_lines (line_id INTEGER, order_id INTEGER, product TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, '2026-12-05', 5),
  (2, '2026-12-05', 5),
  (3, '2026-12-06', 8);
INSERT INTO order_lines VALUES
  (1, 1, 'eggs', 4),
  (2, 1, 'apples', 6),
  (3, 1, 'honey', 9),
  (4, 2, 'milk', 3),
  (5, 3, 'cheese', 12),
  (6, 3, 'bread', 5);`,
  expected: {
    rows: [
      ['2026-12-05', 22, 10],
      ['2026-12-06', 17, 8],
    ],
  },
}

export default puzzle
