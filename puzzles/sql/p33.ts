import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 33,
  publishDate: '2027-02-03',
  difficulty: 'medium',
  bugType: 'rank_vs_row_number',
  status: 'draft',
  title: 'Best selling bouquet each day',
  prompt:
    "The florist wants exactly one row per day showing that day's best selling bouquet, to plan the window display. If two bouquets sell the same number on a day, show the one whose name comes first alphabetically. The AI wrote this query.",
  tables: [{ name: 'daily_sales', columns: ['sale_date', 'bouquet', 'units_sold'] }],
  aiQuery: `WITH ranked AS (
  SELECT sale_date,
         bouquet,
         units_sold,
         RANK() OVER (
           PARTITION BY sale_date
           ORDER BY units_sold DESC
         ) AS rnk
  FROM   daily_sales
)
SELECT sale_date, bouquet, units_sold
FROM   ranked
WHERE  rnk = 1;`,
  options: [
    {
      id: 'a',
      text: 'RANK should be DENSE_RANK, so a tie does not leave a gap in the ranks.',
      sql: `WITH ranked AS (
  SELECT sale_date, bouquet, units_sold,
    DENSE_RANK() OVER (PARTITION BY sale_date ORDER BY units_sold DESC) AS rnk
  FROM daily_sales
)
SELECT sale_date, bouquet, units_sold FROM ranked WHERE rnk = 1;`,
    },
    {
      id: 'b',
      text: 'ORDER BY needs sale_date first, or the ranking mixes bouquets from other days.',
      sql: `WITH ranked AS (
  SELECT sale_date, bouquet, units_sold,
    RANK() OVER (PARTITION BY sale_date ORDER BY sale_date, units_sold DESC) AS rnk
  FROM daily_sales
)
SELECT sale_date, bouquet, units_sold FROM ranked WHERE rnk = 1;`,
    },
    {
      id: 'c',
      text: 'Nothing. RANK and ROW_NUMBER give the same rank 1 row in each day.',
    },
    {
      id: 'd',
      text: 'RANK gives tied bouquets the same rank, so a tied day keeps both rows.',
      correct: true,
    },
  ],
  explanation:
    'RANK gives every row with the same units_sold the same rank, so when two bouquets tie for the top on a day, both get rank 1 and both come back. The florist asked for exactly one row per day. ROW_NUMBER gives each row its own number, and adding bouquet to the ORDER BY picks the alphabetically first name on a tie.',
  fixedQuery: `WITH ranked AS (
  SELECT sale_date,
         bouquet,
         units_sold,
         ROW_NUMBER() OVER (
           PARTITION BY sale_date
           ORDER BY units_sold DESC, bouquet
         ) AS rnk
  FROM   daily_sales
)
SELECT sale_date, bouquet, units_sold
FROM   ranked
WHERE  rnk = 1;`,
  whyAi:
    'RANK, DENSE_RANK and ROW_NUMBER appear side by side in most examples of "top one per group", and they give the same result whenever there are no ties. Models pick one without checking how it treats ties, and test data often has none.',
  setup: `CREATE TABLE daily_sales (sale_date TEXT, bouquet TEXT, units_sold INTEGER);
INSERT INTO daily_sales VALUES
  ('2027-01-04', 'Rose Classic', 10),
  ('2027-01-04', 'Tulip Mix', 7),
  ('2027-01-04', 'Lily White', 10),
  ('2027-01-05', 'Tulip Mix', 9),
  ('2027-01-05', 'Rose Classic', 4),
  ('2027-01-06', 'Peony Blush', 5);`,
  expected: {
    rows: [
      ['2027-01-04', 'Lily White', 10],
      ['2027-01-05', 'Tulip Mix', 9],
      ['2027-01-06', 'Peony Blush', 5],
    ],
  },
}

export default puzzle
