import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 10,
  publishDate: '2027-01-10',
  difficulty: 'medium',
  bugType: 'timezone_cutoff',
  status: 'draft',
  title: 'Orders on the first of December',
  prompt:
    'The flower delivery shop in New York wants the number of orders and revenue for 1 Dec 2026, by New York local time. Timestamps are stored in UTC. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'created_at_utc', 'amount'] }],
  aiQuery: `SELECT COUNT(*)    AS orders,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-12-01'
  AND  created_at_utc <  '2026-12-02';`,
  options: [
    {
      id: 'a',
      text: "The end bound should be '2026-12-01 23:59:59' to keep the range inside one day.",
      sql: `SELECT COUNT(*) AS orders, SUM(amount) AS revenue FROM orders
WHERE created_at_utc >= '2026-12-01' AND created_at_utc <= '2026-12-01 23:59:59';`,
    },
    {
      id: 'b',
      text: "Both bounds should move back 5 hours, starting at '2026-11-30 19:00:00'.",
      sql: `SELECT COUNT(*) AS orders, SUM(amount) AS revenue FROM orders
WHERE created_at_utc >= '2026-11-30 19:00:00' AND created_at_utc < '2026-12-01 19:00:00';`,
    },
    {
      id: 'c',
      text: 'The bounds are UTC midnights, but the New York day runs 05:00 to 05:00 UTC.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. Text timestamps compare correctly with >= and <.',
    },
  ],
  explanation:
    'The query uses midnight to midnight in UTC, which is 7 pm to 7 pm in New York. Late evening orders from 30 Nov are counted and late evening orders from 1 Dec are missed. In December New York is 5 hours behind UTC, so the local day is 05:00 on 1 Dec to 05:00 on 2 Dec in UTC.',
  fixedQuery: `SELECT COUNT(*)    AS orders,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-12-01 05:00:00'
  AND  created_at_utc <  '2026-12-02 05:00:00';`,
  whyAi:
    'Models turn "1 Dec" into the calendar bounds of that date and treat the time zone note as background. When they do convert, they often shift the wrong way, since the sign of the offset is easy to flip.',
  setup: `CREATE TABLE orders (order_id INTEGER, created_at_utc TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, '2026-12-01 03:00:00', 40),
  (2, '2026-12-01 06:00:00', 25),
  (3, '2026-12-01 15:30:00', 30),
  (4, '2026-12-01 23:00:00', 20),
  (5, '2026-12-02 02:00:00', 35),
  (6, '2026-12-02 04:59:59', 10),
  (7, '2026-12-02 05:00:00', 50),
  (8, '2026-11-30 22:00:00', 15);`,
  expected: {
    rows: [[5, 120]],
  },
}

export default puzzle
