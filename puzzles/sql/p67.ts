import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 67,
  publishDate: '2027-03-08',
  difficulty: 'easy',
  bugType: 'month_without_year',
  status: 'draft',
  title: 'Kayak takings since opening',
  prompt:
    "A kayak hire business opened in May 2025. For a chart, it wants its total takings for every month from then to the end of 2026, oldest first. Months with no hires can be left out. hired_on is text in the form '2026-06-14'. The AI wrote this query.",
  tables: [{ name: 'hires', columns: ['hire_id', 'kayak_id', 'hired_on', 'price'] }],
  aiQuery: `SELECT SUBSTR(hired_on, 6, 2) AS month,
       SUM(price) AS takings
FROM   hires
WHERE  hired_on < '2027-01-01'
GROUP BY SUBSTR(hired_on, 6, 2)
ORDER BY month;`,
  options: [
    {
      id: 'a',
      text: 'SUBSTR should start at 5, since positions in a text value count from zero.',
      sql: `SELECT SUBSTR(hired_on, 5, 2) AS month, SUM(price) AS takings
FROM hires
WHERE hired_on < '2027-01-01'
GROUP BY SUBSTR(hired_on, 5, 2)
ORDER BY month;`,
    },
    {
      id: 'b',
      text: 'month is text, so ORDER BY puts month 10 ahead of month 5 on the chart.',
      sql: `SELECT SUBSTR(hired_on, 6, 2) AS month, SUM(price) AS takings
FROM hires
WHERE hired_on < '2027-01-01'
GROUP BY SUBSTR(hired_on, 6, 2)
ORDER BY CAST(SUBSTR(hired_on, 6, 2) AS INTEGER);`,
    },
    {
      id: 'c',
      text: 'Nothing. Each month of trading gets its own row, with the oldest one first.',
    },
    {
      id: 'd',
      text: 'It groups by month number only, so June 2025 and June 2026 share one row.',
      correct: true,
    },
  ],
  explanation:
    "SUBSTR(hired_on, 6, 2) keeps only the month number, such as '06'. Hires from the same month in 2025 and 2026 get the same value, so their takings are added into one row, and the rows run from January to December instead of from the opening month on. Taking the first 7 characters keeps the year and the month, such as '2025-06', which also sorts oldest first.",
  fixedQuery: `SELECT SUBSTR(hired_on, 1, 7) AS month,
       SUM(price) AS takings
FROM   hires
WHERE  hired_on < '2027-01-01'
GROUP BY SUBSTR(hired_on, 1, 7)
ORDER BY month;`,
  whyAi:
    '"Every month" is easily turned into "group by the month part of the date". That works when the data covers a single year, as many examples do, so the missing year is easy to overlook.',
  setup: `CREATE TABLE hires (hire_id INTEGER, kayak_id INTEGER, hired_on TEXT, price INTEGER);
INSERT INTO hires VALUES
  (1, 1, '2025-05-17', 30),
  (2, 2, '2025-06-08', 45),
  (3, 1, '2025-06-21', 30),
  (4, 3, '2025-10-04', 25),
  (5, 2, '2026-04-11', 40),
  (6, 1, '2026-05-02', 35),
  (7, 3, '2026-06-14', 50),
  (8, 2, '2026-06-28', 45),
  (9, 1, '2026-10-10', 20),
  (10, 1, '2027-01-02', 15);`,
  expected: {
    ordered: true,
    rows: [
      ['2025-05', 30],
      ['2025-06', 75],
      ['2025-10', 25],
      ['2026-04', 40],
      ['2026-05', 35],
      ['2026-06', 95],
      ['2026-10', 20],
    ],
  },
}

export default puzzle
