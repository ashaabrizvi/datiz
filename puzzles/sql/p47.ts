import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 47,
  publishDate: '2027-02-16',
  difficulty: 'hard',
  bugType: 'timezone_cutoff',
  status: 'draft',
  title: 'March takings for the food truck',
  prompt:
    'A food truck in Chicago wants its number of sales and revenue for March 2026, by Chicago local time. It often trades past midnight. Timestamps are stored in UTC. Chicago is on UTC-6 until clocks go forward on 8 March 2026, and on UTC-5 after that. The AI wrote this query.',
  tables: [{ name: 'sales', columns: ['sale_id', 'sold_at_utc', 'amount'] }],
  aiQuery: `SELECT COUNT(*)    AS sales,
       SUM(amount) AS revenue
FROM   sales
WHERE  sold_at_utc >= '2026-03-01 06:00:00'
  AND  sold_at_utc <  '2026-04-01 06:00:00';`,
  options: [
    {
      id: 'a',
      text: 'Both bounds should be 05:00 UTC, since most of March is on summer time.',
      sql: `SELECT COUNT(*) AS sales, SUM(amount) AS revenue FROM sales
WHERE sold_at_utc >= '2026-03-01 05:00:00' AND sold_at_utc < '2026-04-01 05:00:00';`,
    },
    {
      id: 'b',
      text: 'Chicago is behind UTC, so both bounds should move back to 18:00 the day before.',
      sql: `SELECT COUNT(*) AS sales, SUM(amount) AS revenue FROM sales
WHERE sold_at_utc >= '2026-02-28 18:00:00' AND sold_at_utc < '2026-03-31 18:00:00';`,
    },
    {
      id: 'c',
      text: 'Nothing. Each bound is Chicago midnight moved six hours ahead into UTC.',
    },
    {
      id: 'd',
      text: 'The end bound still uses UTC-6, but Chicago midnight on 1 April is 05:00 UTC.',
      correct: true,
    },
  ],
  explanation:
    'The start bound is right: on 1 March Chicago is still on UTC-6, so local midnight is 06:00 UTC. By 1 April the clocks have gone forward, so local midnight is 05:00 UTC. The AI query applied the winter offset to both ends, so the last bound is an hour late and sales made between midnight and 1 am on 1 April, local time, are counted as March.',
  fixedQuery: `SELECT COUNT(*)    AS sales,
       SUM(amount) AS revenue
FROM   sales
WHERE  sold_at_utc >= '2026-03-01 06:00:00'
  AND  sold_at_utc <  '2026-04-01 05:00:00';`,
  whyAi:
    'Models work out the offset once and reuse it for every bound. A single offset is right for most date ranges, so they rarely stop to check whether a clock change falls inside the range.',
  setup: `CREATE TABLE sales (sale_id INTEGER, sold_at_utc TEXT, amount INTEGER);
INSERT INTO sales VALUES
  (1, '2026-03-01 05:30:00', 12),
  (2, '2026-03-01 18:15:00', 9),
  (3, '2026-03-14 02:40:00', 15),
  (4, '2026-03-21 23:05:00', 11),
  (5, '2026-03-31 23:50:00', 14),
  (6, '2026-04-01 04:30:00', 10),
  (7, '2026-04-01 05:20:00', 13),
  (8, '2026-04-01 05:45:00', 8);`,
  expected: { rows: [[5, 59]] },
}

export default puzzle
