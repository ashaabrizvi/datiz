import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 7,
  publishDate: '2027-01-07',
  difficulty: 'hard',
  bugType: 'window_frame_default',
  status: 'draft',
  title: 'Latest order per cafe',
  prompt:
    "The bakery chain wants every wholesale order listed next to that cafe's most recent order size, to spot cafes that are cutting back. Each cafe places at most one order a day. The AI wrote this query.",
  tables: [{ name: 'wholesale_orders', columns: ['order_id', 'cafe_id', 'order_date', 'loaves'] }],
  aiQuery: `SELECT order_id,
       cafe_id,
       loaves,
       LAST_VALUE(loaves) OVER (
         PARTITION BY cafe_id
         ORDER BY order_date
       ) AS latest_loaves
FROM   wholesale_orders;`,
  options: [
    {
      id: 'a',
      text: 'ORDER BY order_date should be DESC, so the latest order lands last in the window.',
      sql: `SELECT order_id, cafe_id, loaves,
  LAST_VALUE(loaves) OVER (PARTITION BY cafe_id ORDER BY order_date DESC) AS latest_loaves
FROM wholesale_orders;`,
    },
    {
      id: 'b',
      text: 'LAST_VALUE should be MAX, since the latest order has the highest date.',
      sql: `SELECT order_id, cafe_id, loaves,
  MAX(loaves) OVER (PARTITION BY cafe_id ORDER BY order_date) AS latest_loaves
FROM wholesale_orders;`,
    },
    {
      id: 'c',
      text: "With ORDER BY, the frame stops at the current row's date and misses later orders.",
      correct: true,
    },
    {
      id: 'd',
      text: 'ORDER BY needs order_id as a tie breaker, or LAST_VALUE picks a random row.',
      sql: `SELECT order_id, cafe_id, loaves,
  LAST_VALUE(loaves) OVER (PARTITION BY cafe_id ORDER BY order_date, order_id) AS latest_loaves
FROM wholesale_orders;`,
    },
  ],
  explanation:
    'When a window has ORDER BY and no frame, the frame runs from the start of the partition to the current row and any rows with the same order_date. LAST_VALUE then returns the current order, so each order is compared with itself instead of the cafe\'s latest order. Adding ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING lets it see the whole partition and return the true latest order.',
  fixedQuery: `SELECT order_id,
       cafe_id,
       loaves,
       LAST_VALUE(loaves) OVER (
         PARTITION BY cafe_id
         ORDER BY order_date
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS latest_loaves
FROM   wholesale_orders;`,
  whyAi:
    'The default frame is invisible in the query text, and LAST_VALUE reads like it means "last in the partition". Models copy the short form because it is far more common in examples than the version with an explicit frame.',
  setup: `CREATE TABLE wholesale_orders (order_id INTEGER, cafe_id INTEGER, order_date TEXT, loaves INTEGER);
INSERT INTO wholesale_orders VALUES
  (1, 1, '2026-11-02', 40),
  (2, 1, '2026-11-09', 35),
  (3, 1, '2026-11-16', 20),
  (4, 2, '2026-11-03', 50),
  (5, 2, '2026-11-10', 55),
  (6, 3, '2026-11-05', 30);`,
  expected: {
    rows: [
      [1, 1, 40, 20],
      [2, 1, 35, 20],
      [3, 1, 20, 20],
      [4, 2, 50, 55],
      [5, 2, 55, 55],
      [6, 3, 30, 30],
    ],
  },
}

export default puzzle
