import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 71,
  publishDate: '2027-03-12',
  difficulty: 'hard',
  bugType: 'lag_skips_missing_days',
  status: 'draft',
  title: 'Big gains on the hive scales',
  prompt:
    'A honey farm keeps each hive on a scale that sends one weight a day. If a scale is offline, there is no row for that hive on that day. day_no numbers the days of the season 1, 2, 3 and so on. The farm wants every hive and day where the weight was at least 2 kg above the same hive on the day before. The AI wrote this query.',
  tables: [{ name: 'hive_weights', columns: ['hive_id', 'day_no', 'weight_kg'] }],
  aiQuery: `WITH compared AS (
  SELECT hive_id,
         day_no,
         weight_kg,
         LAG(weight_kg) OVER (PARTITION BY hive_id
                              ORDER BY day_no) AS prev_weight
  FROM   hive_weights
)
SELECT hive_id,
       day_no
FROM   compared
WHERE  weight_kg - prev_weight >= 2;`,
  options: [
    {
      id: 'a',
      text: 'LAG returns the previous row, and that can hold a weight from days earlier.',
      correct: true,
    },
    {
      id: 'b',
      text: "LAG needs a default of 0, so that each hive's first weight is tested as well.",
      sql: `WITH compared AS (
  SELECT hive_id, day_no, weight_kg,
         LAG(weight_kg, 1, 0) OVER (PARTITION BY hive_id ORDER BY day_no) AS prev_weight
  FROM hive_weights
)
SELECT hive_id, day_no FROM compared WHERE weight_kg - prev_weight >= 2;`,
    },
    {
      id: 'c',
      text: 'LAG reads the next row in ascending order, so it needs ORDER BY day_no DESC.',
      sql: `WITH compared AS (
  SELECT hive_id, day_no, weight_kg,
         LAG(weight_kg) OVER (PARTITION BY hive_id ORDER BY day_no DESC) AS prev_weight
  FROM hive_weights
)
SELECT hive_id, day_no FROM compared WHERE weight_kg - prev_weight >= 2;`,
    },
    {
      id: 'd',
      text: 'Nothing. Within each hive, LAG compares every weight with the day before.',
    },
  ],
  explanation:
    "LAG moves back one row, not one day. After a gap, the previous row is the hive's last weight before the scale went offline, so a gain built up over several days is reported as a one day gain. Fetching the previous row's day_no as well, and keeping only rows where it is exactly one less, limits the check to real day to day gains.",
  fixedQuery: `WITH compared AS (
  SELECT hive_id,
         day_no,
         weight_kg,
         LAG(weight_kg) OVER (PARTITION BY hive_id
                              ORDER BY day_no) AS prev_weight,
         LAG(day_no) OVER (PARTITION BY hive_id
                           ORDER BY day_no) AS prev_day
  FROM   hive_weights
)
SELECT hive_id,
       day_no
FROM   compared
WHERE  weight_kg - prev_weight >= 2
  AND  prev_day = day_no - 1;`,
  whyAi:
    'LAG is the usual tool for "compared with the day before", and most examples use data with a row for every day. Models reuse the pattern without checking that the previous row really is the previous day.',
  setup: `CREATE TABLE hive_weights (hive_id INTEGER, day_no INTEGER, weight_kg INTEGER);
INSERT INTO hive_weights VALUES
  (1, 1, 30),
  (1, 2, 31),
  (1, 3, 34),
  (1, 6, 38),
  (1, 7, 39),
  (2, 1, 27),
  (2, 2, 29),
  (2, 3, 28),
  (2, 5, 29),
  (2, 6, 32),
  (3, 2, 41),
  (3, 4, 44),
  (3, 5, 43);`,
  expected: {
    rows: [
      [1, 3],
      [2, 2],
      [2, 6],
    ],
  },
}

export default puzzle
