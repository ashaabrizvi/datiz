import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 11,
  publishDate: '2027-01-11',
  difficulty: 'easy',
  bugType: 'null_not_equal',
  status: 'draft',
  title: 'Billed print jobs',
  prompt:
    'The print shop wants the total amount of all jobs that were not refunded, including jobs still in progress. status stays NULL while a job is in progress. The AI wrote this query.',
  tables: [{ name: 'print_jobs', columns: ['job_id', 'customer_id', 'status', 'amount'] }],
  aiQuery: `SELECT SUM(amount) AS total
FROM   print_jobs
WHERE  status <> 'refunded';`,
  options: [
    {
      id: 'a',
      text: 'Jobs in progress have a NULL status, and the <> check drops NULL rows.',
      correct: true,
    },
    {
      id: 'b',
      text: 'The check should use != instead of <>, which some databases reject.',
      sql: `SELECT SUM(amount) AS total FROM print_jobs WHERE status != 'refunded';`,
    },
    {
      id: 'c',
      text: 'SUM(amount) should be SUM(COALESCE(amount, 0)) so blanks count as zero.',
      sql: `SELECT SUM(COALESCE(amount, 0)) AS total FROM print_jobs WHERE status <> 'refunded';`,
    },
    {
      id: 'd',
      text: "The check should be NOT LIKE 'refund%' to catch other spellings.",
      sql: `SELECT SUM(amount) AS total FROM print_jobs WHERE status NOT LIKE 'refund%';`,
    },
  ],
  explanation:
    "Jobs that are still in progress have no status yet, so status is NULL. NULL <> 'refunded' is unknown, not true, and WHERE keeps only rows where the condition is true. Adding OR status IS NULL brings those jobs back.",
  fixedQuery: `SELECT SUM(amount) AS total
FROM   print_jobs
WHERE  status <> 'refunded'
   OR  status IS NULL;`,
  whyAi:
    'In most programming languages, null != "refunded" is true, and models carry that habit into SQL. The query reads exactly like the request, so nothing looks off unless you know the column has NULLs.',
  setup: `CREATE TABLE print_jobs (job_id INTEGER, customer_id INTEGER, status TEXT, amount INTEGER);
INSERT INTO print_jobs VALUES
  (1, 21, 'done', 40),
  (2, 22, 'refunded', 25),
  (3, 23, NULL, 30),
  (4, 21, 'done', 15),
  (5, 24, NULL, 20),
  (6, 25, 'refunded', 50),
  (7, 26, 'done', 35);`,
  expected: {
    rows: [[140]],
  },
}

export default puzzle
