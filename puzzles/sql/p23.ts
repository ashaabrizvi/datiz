import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 23,
  publishDate: '2027-01-23',
  difficulty: 'medium',
  bugType: 'timezone_cutoff',
  status: 'draft',
  title: 'Revenue per store on 1 December',
  prompt:
    'A coffee roaster with cafes in Tokyo (UTC+9) wants revenue per store for 1 Dec 2026 as a Tokyo calendar day (midnight to midnight, Tokyo time). Timestamps are stored in UTC. The AI wrote this query.',
  tables: [{ name: 'orders', columns: ['order_id', 'store_id', 'created_at_utc', 'amount'] }],
  aiQuery: `SELECT store_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-12-01 00:00:00'
  AND  created_at_utc <  '2026-12-02 00:00:00'
GROUP BY store_id;`,
  options: [
    {
      id: 'a',
      text: 'It uses the UTC day. Tokyo 1 Dec runs from 15:00 UTC on 30 Nov to 15:00 UTC on 1 Dec.',
      correct: true,
    },
    {
      id: 'b',
      text: "The upper bound should be <= '2026-12-01 23:59:59' so the last second of the day is kept.",
      sql: `SELECT store_id, SUM(amount) AS revenue FROM orders
WHERE created_at_utc >= '2026-12-01 00:00:00' AND created_at_utc <= '2026-12-01 23:59:59'
GROUP BY store_id;`,
    },
    {
      id: 'c',
      text: 'Tokyo is nine hours ahead, so both bounds move nine hours later: 09:00 UTC to 09:00 UTC.',
      sql: `SELECT store_id, SUM(amount) AS revenue FROM orders
WHERE created_at_utc >= '2026-12-01 09:00:00' AND created_at_utc < '2026-12-02 09:00:00'
GROUP BY store_id;`,
    },
    {
      id: 'd',
      text: 'Nothing. The timestamps share one format, so the text comparison is exact.',
    },
  ],
  explanation:
    'The filter selects the UTC calendar day, but the request is for the Tokyo calendar day. Midnight in Tokyo is 15:00 UTC the day before, so the local day 1 Dec is 30 Nov 15:00 to 1 Dec 15:00 in UTC. The AI query misses early morning Tokyo orders and picks up orders from the next local day.',
  fixedQuery: `SELECT store_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-11-30 15:00:00'
  AND  created_at_utc <  '2026-12-01 15:00:00'
GROUP BY store_id;`,
  whyAi:
    'Models turn a date in the request straight into midnight bounds on whatever timestamp column exists. The time zone in the prompt is noted but rarely applied, and when it is, the shift often goes the wrong way.',
  setup: `CREATE TABLE orders (order_id INTEGER, store_id INTEGER, created_at_utc TEXT, amount INTEGER);
INSERT INTO orders VALUES
  (1, 1, '2026-11-30 14:30:00', 10),
  (2, 1, '2026-11-30 15:10:00', 20),
  (3, 1, '2026-11-30 23:00:00', 30),
  (4, 2, '2026-12-01 03:00:00', 40),
  (5, 2, '2026-12-01 14:59:00', 50),
  (6, 2, '2026-12-01 15:00:00', 60),
  (7, 1, '2026-12-01 20:00:00', 70),
  (8, 3, '2026-12-01 16:00:00', 25);`,
  expected: {
    rows: [
      [1, 50],
      [2, 90],
    ],
  },
}

export default puzzle
