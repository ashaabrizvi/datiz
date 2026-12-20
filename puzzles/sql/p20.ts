import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 20,
  publishDate: '2027-01-20',
  difficulty: 'easy',
  bugType: 'integer_division',
  status: 'draft',
  title: 'Late meal kit deliveries',
  prompt:
    'A meal kit company wants each driver\'s share of late deliveries, as a decimal between 0 and 1 rounded to two places. was_late is 1 for late and 0 for on time. The AI wrote this query.',
  tables: [{ name: 'deliveries', columns: ['delivery_id', 'driver_id', 'was_late'] }],
  aiQuery: `SELECT driver_id,
       ROUND(SUM(was_late) / COUNT(*), 2) AS late_share
FROM   deliveries
GROUP BY driver_id;`,
  options: [
    {
      id: 'a',
      text: 'SUM(was_late) adds up flag values instead of counting the late rows.',
      sql: `SELECT driver_id, ROUND(COUNT(was_late) / COUNT(*), 2) AS late_share FROM deliveries GROUP BY driver_id;`,
    },
    {
      id: 'b',
      text: 'ROUND(..., 2) should be ROUND(..., 4), since two places loses detail.',
      sql: `SELECT driver_id, ROUND(SUM(was_late) / COUNT(*), 4) AS late_share FROM deliveries GROUP BY driver_id;`,
    },
    {
      id: 'c',
      text: 'COUNT(*) should be COUNT(DISTINCT driver_id) to divide per driver.',
      sql: `SELECT driver_id, ROUND(SUM(was_late) / COUNT(DISTINCT driver_id), 2) AS late_share FROM deliveries GROUP BY driver_id;`,
    },
    {
      id: 'd',
      text: 'Both sides are whole numbers, so the division drops the fraction.',
      correct: true,
    },
  ],
  explanation:
    'SUM of an integer column divided by COUNT(*) is integer division, so 1 / 4 becomes 0 before ROUND ever sees it. Every driver with some on time deliveries shows 0. Multiply by 1.0 first so the division keeps its decimals.',
  fixedQuery: `SELECT driver_id,
       ROUND(SUM(was_late) * 1.0 / COUNT(*), 2) AS late_share
FROM   deliveries
GROUP BY driver_id;`,
  whyAi:
    'In many languages dividing two numbers gives a decimal, and models carry that habit into SQL. The ROUND makes the query look careful about decimals, which hides the problem.',
  setup: `CREATE TABLE deliveries (delivery_id INTEGER, driver_id TEXT, was_late INTEGER);
INSERT INTO deliveries VALUES
  (1, 'D1', 0),
  (2, 'D1', 1),
  (3, 'D1', 0),
  (4, 'D1', 0),
  (5, 'D2', 1),
  (6, 'D2', 0),
  (7, 'D2', 1),
  (8, 'D2', 0),
  (9, 'D2', 0),
  (10, 'D3', 1),
  (11, 'D3', 0);`,
  expected: {
    rows: [
      ['D1', 0.25],
      ['D2', 0.4],
      ['D3', 0.5],
    ],
  },
}

export default puzzle
