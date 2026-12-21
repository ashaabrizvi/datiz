import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 51,
  publishDate: '2027-02-21',
  difficulty: 'hard',
  bugType: 'window_frame_default',
  status: 'draft',
  title: "Each level's share of the day",
  prompt:
    "The parking garage counts the cars parked on each level once a day. It wants every count shown with that level's share of the whole day's cars, as a percentage rounded to one decimal. The AI wrote this query.",
  tables: [{ name: 'level_counts', columns: ['count_date', 'level', 'cars'] }],
  aiQuery: `SELECT count_date,
       level,
       cars,
       ROUND(100.0 * cars / SUM(cars) OVER (
         PARTITION BY count_date
         ORDER BY level
       ), 1) AS pct_of_day
FROM   level_counts;`,
  options: [
    {
      id: 'a',
      text: 'The default frame is RANGE, so it should say ROWS to stop levels being merged.',
      sql: `SELECT count_date, level, cars,
  ROUND(100.0 * cars / SUM(cars) OVER (
    PARTITION BY count_date ORDER BY level
    ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW
  ), 1) AS pct_of_day
FROM level_counts;`,
    },
    {
      id: 'b',
      text: "Nothing. PARTITION BY count_date limits the SUM to that day's levels.",
    },
    {
      id: 'c',
      text: 'PARTITION BY should list level as well, so each level is summed on its own.',
      sql: `SELECT count_date, level, cars,
  ROUND(100.0 * cars / SUM(cars) OVER (
    PARTITION BY count_date, level ORDER BY level
  ), 1) AS pct_of_day
FROM level_counts;`,
    },
    {
      id: 'd',
      text: "With ORDER BY, the window SUM becomes a running total, not the day's total.",
      correct: true,
    },
  ],
  explanation:
    "Adding ORDER BY to a window without a frame clause sets the frame to run from the first row of the partition up to the current row. SUM then adds up only the levels so far, so the lowest level always shows 100.0 and the shares in a day add up to far more than 100. Removing ORDER BY from the window makes SUM cover the whole day. If the rows should come out sorted, put ORDER BY at the end of the query instead.",
  fixedQuery: `SELECT count_date,
       level,
       cars,
       ROUND(100.0 * cars / SUM(cars) OVER (
         PARTITION BY count_date
       ), 1) AS pct_of_day
FROM   level_counts;`,
  whyAi:
    'Models often add ORDER BY inside a window to make the output look tidy, treating it as harmless. For ranking functions it is needed, but for SUM it quietly changes the frame, which is easy to miss when the request never mentions a running total.',
  setup: `CREATE TABLE level_counts (count_date TEXT, level INTEGER, cars INTEGER);
INSERT INTO level_counts VALUES
  ('2027-01-11', 1, 40),
  ('2027-01-11', 2, 30),
  ('2027-01-11', 3, 10),
  ('2027-01-12', 1, 25),
  ('2027-01-12', 2, 25),
  ('2027-01-12', 3, 50);`,
  expected: {
    rows: [
      ['2027-01-11', 1, 40, 50],
      ['2027-01-11', 2, 30, 37.5],
      ['2027-01-11', 3, 10, 12.5],
      ['2027-01-12', 1, 25, 25],
      ['2027-01-12', 2, 25, 25],
      ['2027-01-12', 3, 50, 50],
    ],
  },
}

export default puzzle
