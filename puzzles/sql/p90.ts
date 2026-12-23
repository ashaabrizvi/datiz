import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 90,
  publishDate: '2027-03-31',
  difficulty: 'medium',
  bugType: 'running_total_no_partition',
  status: 'draft',
  title: 'Month by month at the aquarium shop',
  prompt:
    'An aquarium shop wants each month listed with its takings and the takings so far in that calendar year, that month included. The table holds one row for every month of 2025 and 2026, with sales_month as a number from 1 to 12. The AI wrote this query.',
  tables: [
    { name: 'monthly_takings', columns: ['sales_year', 'sales_month', 'takings'] },
  ],
  aiQuery: `SELECT sales_year,
       sales_month,
       takings,
       SUM(takings) OVER (
         ORDER BY sales_year, sales_month
       ) AS takings_so_far
FROM   monthly_takings;`,
  options: [
    {
      id: 'a',
      text: 'The total does not restart each January; it needs PARTITION BY sales_year.',
      correct: true,
    },
    {
      id: 'b',
      text: 'The window should order by sales_month only, so each total starts at January.',
      sql: `SELECT sales_year,
       sales_month,
       takings,
       SUM(takings) OVER (
         ORDER BY sales_month
       ) AS takings_so_far
FROM   monthly_takings;`,
    },
    {
      id: 'c',
      text: 'It needs ROWS BETWEEN 11 PRECEDING AND CURRENT ROW to cover just one year.',
      sql: `SELECT sales_year,
       sales_month,
       takings,
       SUM(takings) OVER (
         ORDER BY sales_year, sales_month
         ROWS BETWEEN 11 PRECEDING AND CURRENT ROW
       ) AS takings_so_far
FROM   monthly_takings;`,
    },
    {
      id: 'd',
      text: 'Nothing. Sorting by year and then month builds up each year from January.',
    },
  ],
  explanation:
    'Sorting by year and month puts the rows in the right order, but it does not split them into years. The window carries on adding from December into January, so every month in the second year also includes the whole of the first year. PARTITION BY sales_year starts the sum again for each year.',
  fixedQuery: `SELECT sales_year,
       sales_month,
       takings,
       SUM(takings) OVER (
         PARTITION BY sales_year
         ORDER BY sales_month
       ) AS takings_so_far
FROM   monthly_takings;`,
  whyAi:
    'Models often read "so far" as a plain running total and put the year in ORDER BY, which looks like it handles the calendar. The first year comes out right, so a quick look at the top rows does not show the mistake.',
  setup: `CREATE TABLE monthly_takings (sales_year INTEGER, sales_month INTEGER, takings INTEGER);
INSERT INTO monthly_takings VALUES
  (2025, 1, 340),
  (2025, 2, 380),
  (2025, 3, 310),
  (2025, 4, 350),
  (2025, 5, 390),
  (2025, 6, 320),
  (2025, 7, 360),
  (2025, 8, 400),
  (2025, 9, 330),
  (2025, 10, 370),
  (2025, 11, 300),
  (2025, 12, 340),
  (2026, 1, 380),
  (2026, 2, 420),
  (2026, 3, 350),
  (2026, 4, 390),
  (2026, 5, 430),
  (2026, 6, 360),
  (2026, 7, 400),
  (2026, 8, 440),
  (2026, 9, 370),
  (2026, 10, 410),
  (2026, 11, 340),
  (2026, 12, 380);`,
  expected: {
    rows: [
      [2025, 1, 340, 340],
      [2025, 2, 380, 720],
      [2025, 3, 310, 1030],
      [2025, 4, 350, 1380],
      [2025, 5, 390, 1770],
      [2025, 6, 320, 2090],
      [2025, 7, 360, 2450],
      [2025, 8, 400, 2850],
      [2025, 9, 330, 3180],
      [2025, 10, 370, 3550],
      [2025, 11, 300, 3850],
      [2025, 12, 340, 4190],
      [2026, 1, 380, 380],
      [2026, 2, 420, 800],
      [2026, 3, 350, 1150],
      [2026, 4, 390, 1540],
      [2026, 5, 430, 1970],
      [2026, 6, 360, 2330],
      [2026, 7, 400, 2730],
      [2026, 8, 440, 3170],
      [2026, 9, 370, 3540],
      [2026, 10, 410, 3950],
      [2026, 11, 340, 4290],
      [2026, 12, 380, 4670],
    ],
  },
}

export default puzzle
