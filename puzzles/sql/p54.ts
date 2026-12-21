import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 54,
  publishDate: '2027-02-24',
  difficulty: 'easy',
  bugType: 'wrong_group_by_column',
  status: 'draft',
  title: 'Monthly alteration revenue',
  prompt:
    "A tailor wants total alteration revenue for each month from July to December 2026, one row per month. paid_on is stored as text such as '2026-07-03', with no time part. The AI wrote this query.",
  tables: [{ name: 'alterations', columns: ['job_id', 'customer_id', 'paid_on', 'price'] }],
  aiQuery: `SELECT substr(paid_on, 1, 7) AS month,
       SUM(price) AS revenue
FROM   alterations
WHERE  paid_on >= '2026-07-01'
  AND  paid_on <  '2027-01-01'
GROUP BY paid_on;`,
  options: [
    {
      id: 'a',
      text: 'The range should end at paid_on <= \'2026-12-31\', or December is cut short.',
      sql: `SELECT substr(paid_on, 1, 7) AS month, SUM(price) AS revenue FROM alterations
WHERE paid_on >= '2026-07-01' AND paid_on <= '2026-12-31'
GROUP BY paid_on;`,
    },
    {
      id: 'b',
      text: 'It groups by the full date, so a month is split into one row per day.',
      correct: true,
    },
    {
      id: 'c',
      text: 'Nothing. Showing only the month turns each row into a monthly total.',
    },
    {
      id: 'd',
      text: 'It should also group by customer_id, so jobs on one day are not merged.',
      sql: `SELECT substr(paid_on, 1, 7) AS month, SUM(price) AS revenue FROM alterations
WHERE paid_on >= '2026-07-01' AND paid_on < '2027-01-01'
GROUP BY paid_on, customer_id;`,
    },
  ],
  explanation:
    'GROUP BY decides what one output row means. Grouping by paid_on makes one row per day, and the SELECT only shows the month of that day, so a month with payments on several days appears several times with partial totals. Group by the month expression instead to get one total per month.',
  fixedQuery: `SELECT substr(paid_on, 1, 7) AS month,
       SUM(price) AS revenue
FROM   alterations
WHERE  paid_on >= '2026-07-01'
  AND  paid_on <  '2027-01-01'
GROUP BY substr(paid_on, 1, 7);`,
  whyAi:
    'Models often group by the raw column and reshape it only in the SELECT. The labels then look monthly, so the extra rows are easy to miss.',
  setup: `CREATE TABLE alterations (job_id INTEGER, customer_id INTEGER, paid_on TEXT, price INTEGER);
INSERT INTO alterations VALUES
  (1, 1, '2026-06-28', 40),
  (2, 2, '2026-07-03', 25),
  (3, 3, '2026-07-03', 30),
  (4, 1, '2026-07-19', 45),
  (5, 4, '2026-08-08', 60),
  (6, 2, '2026-09-14', 35),
  (7, 5, '2026-09-30', 20),
  (8, 3, '2026-10-11', 50),
  (9, 4, '2026-11-02', 15),
  (10, 1, '2026-11-25', 40),
  (11, 5, '2026-12-06', 70);`,
  expected: {
    rows: [
      ['2026-07', 100],
      ['2026-08', 60],
      ['2026-09', 55],
      ['2026-10', 50],
      ['2026-11', 55],
      ['2026-12', 70],
    ],
  },
}

export default puzzle
