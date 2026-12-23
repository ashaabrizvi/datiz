import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 83,
  publishDate: '2027-03-24',
  difficulty: 'hard',
  bugType: 'window_frame_default',
  status: 'draft',
  title: 'Most skis out at one time',
  prompt:
    'A ski hire shop wants the highest number of pairs it has had out at one moment this season, to decide how many to buy. pairs_change is positive when skis go out and negative when they come back. Many hires last several days. moved_on is a date with no time, and movement_id goes up in the order the movements happened. All skis were in the shop at the start. The AI wrote this query.',
  tables: [
    { name: 'ski_movements', columns: ['movement_id', 'moved_on', 'pairs_change'] },
  ],
  aiQuery: `WITH running AS (
  SELECT movement_id,
         SUM(pairs_change) OVER (
           ORDER BY moved_on
         ) AS pairs_out
  FROM   ski_movements
)
SELECT MAX(pairs_out) AS most_pairs_out
FROM   running;`,
  options: [
    {
      id: 'a',
      text: 'Movements on the same date are added in one step, so a peak during a day is missed.',
      correct: true,
    },
    {
      id: 'b',
      text: 'It needs PARTITION BY moved_on, so the count of pairs out starts again each day.',
      sql: `WITH running AS (
  SELECT movement_id,
         SUM(pairs_change) OVER (
           PARTITION BY moved_on ORDER BY moved_on
         ) AS pairs_out
  FROM   ski_movements
)
SELECT MAX(pairs_out) AS most_pairs_out
FROM   running;`,
    },
    {
      id: 'c',
      text: 'Nothing. ORDER BY in the window adds movements one at a time, and MAX finds the peak.',
    },
    {
      id: 'd',
      text: 'Returns should be filtered out first, or they cancel hires and hide the real peak.',
      sql: `WITH running AS (
  SELECT movement_id,
         SUM(pairs_change) OVER (
           ORDER BY moved_on
         ) AS pairs_out
  FROM   ski_movements
  WHERE  pairs_change > 0
)
SELECT MAX(pairs_out) AS most_pairs_out
FROM   running;`,
    },
  ],
  explanation:
    "With ORDER BY and no frame clause, the window runs up to the current row plus every row with the same moved_on. All movements on one date therefore show the same number, the count at the end of that day. If skis go out in the morning and others come back in the afternoon, the higher count in between never appears, so MAX can come out too low. Adding movement_id to the window's ORDER BY makes every row its own step.",
  fixedQuery: `WITH running AS (
  SELECT movement_id,
         SUM(pairs_change) OVER (
           ORDER BY moved_on, movement_id
         ) AS pairs_out
  FROM   ski_movements
)
SELECT MAX(pairs_out) AS most_pairs_out
FROM   running;`,
  whyAi:
    'A running total ordered by date is a standard pattern, and it works row by row when each date appears once. Models reuse it without checking for repeated dates, and the default frame that groups them is not visible in the query.',
  setup: `CREATE TABLE ski_movements (movement_id INTEGER, moved_on TEXT, pairs_change INTEGER);
INSERT INTO ski_movements VALUES
  (1, '2027-01-08', 6),
  (2, '2027-01-08', 5),
  (3, '2027-01-08', -4),
  (4, '2027-01-09', 3),
  (5, '2027-01-09', -8),
  (6, '2027-01-10', 6);`,
  expected: {
    rows: [
      [11],
    ],
  },
}

export default puzzle
