import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 41,
  publishDate: '2027-02-11',
  difficulty: 'easy',
  bugType: 'count_star_vs_distinct',
  status: 'draft',
  title: 'December jobs per mechanic',
  prompt:
    "A bike repair shop wants the number of repair jobs each mechanic finished in December 2026. The shop's export has one row for each part fitted, and every job fits at least one part. The AI wrote this query.",
  tables: [{ name: 'repair_lines', columns: ['job_id', 'mechanic_id', 'job_date', 'part'] }],
  aiQuery: `SELECT mechanic_id,
       COUNT(*) AS jobs
FROM   repair_lines
WHERE  job_date >= '2026-12-01'
  AND  job_date <  '2027-01-01'
GROUP BY mechanic_id;`,
  options: [
    {
      id: 'a',
      text: "The end date should be < '2026-12-31', since '2027-01-01' is in January.",
      sql: `SELECT mechanic_id, COUNT(*) AS jobs FROM repair_lines
WHERE job_date >= '2026-12-01' AND job_date < '2026-12-31'
GROUP BY mechanic_id;`,
    },
    {
      id: 'b',
      text: 'COUNT(*) counts part rows, so a job with three parts counts as three.',
      correct: true,
    },
    {
      id: 'c',
      text: 'It should be COUNT(DISTINCT mechanic_id), so no mechanic is counted twice.',
      sql: `SELECT mechanic_id, COUNT(DISTINCT mechanic_id) AS jobs FROM repair_lines
WHERE job_date >= '2026-12-01' AND job_date < '2027-01-01'
GROUP BY mechanic_id;`,
    },
    {
      id: 'd',
      text: 'It should group by job_id as well, so each job is counted on its own.',
      sql: `SELECT mechanic_id, COUNT(*) AS jobs FROM repair_lines
WHERE job_date >= '2026-12-01' AND job_date < '2027-01-01'
GROUP BY mechanic_id, job_id;`,
    },
  ],
  explanation:
    'Each row is one part, not one job. A job where two parts were fitted has two rows, so COUNT(*) counts it twice. COUNT(DISTINCT job_id) counts each job once per mechanic.',
  fixedQuery: `SELECT mechanic_id,
       COUNT(DISTINCT job_id) AS jobs
FROM   repair_lines
WHERE  job_date >= '2026-12-01'
  AND  job_date <  '2027-01-01'
GROUP BY mechanic_id;`,
  whyAi:
    'Models tend to assume a table holds one row per thing being counted. "Number of jobs" becomes COUNT(*) without checking what a row in the export stands for.',
  setup: `CREATE TABLE repair_lines (job_id INTEGER, mechanic_id INTEGER, job_date TEXT, part TEXT);
INSERT INTO repair_lines VALUES
  (1, 1, '2026-12-02', 'chain'),
  (1, 1, '2026-12-02', 'brake pads'),
  (2, 1, '2026-12-10', 'inner tube'),
  (3, 2, '2026-12-04', 'tyre'),
  (3, 2, '2026-12-04', 'inner tube'),
  (3, 2, '2026-12-04', 'valve'),
  (4, 2, '2026-12-31', 'brake cable'),
  (5, 2, '2026-11-28', 'chain'),
  (6, 3, '2026-12-15', 'saddle');`,
  expected: {
    rows: [
      [1, 2],
      [2, 2],
      [3, 1],
    ],
  },
}

export default puzzle
