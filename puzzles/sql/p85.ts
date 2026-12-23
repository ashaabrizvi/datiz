import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 85,
  publishDate: '2027-03-26',
  difficulty: 'medium',
  bugType: 'distinct_hides_problem',
  status: 'draft',
  title: 'Free security check for bigger jobs',
  prompt:
    'A locksmith offers a free security check to the customer on every February 2027 job where three or more locks were fitted. It wants the job_id and customer_id of those jobs. jobs has one row per job, and locks_fitted has one row for every single lock put in. The AI wrote this query.',
  tables: [
    { name: 'jobs', columns: ['job_id', 'customer_id', 'done_on'] },
    { name: 'locks_fitted', columns: ['fitting_id', 'job_id', 'lock_model'] },
  ],
  aiQuery: `SELECT j.job_id,
       j.customer_id
FROM   jobs j
JOIN   locks_fitted f ON f.job_id = j.job_id
WHERE  j.done_on >= '2027-02-01'
  AND  j.done_on <  '2027-03-01'
GROUP BY j.job_id, j.customer_id
HAVING COUNT(DISTINCT f.lock_model) >= 3;`,
  options: [
    {
      id: 'a',
      text: 'It should be COUNT(DISTINCT f.job_id), because the offer is made per job.',
      sql: `SELECT j.job_id,
       j.customer_id
FROM   jobs j
JOIN   locks_fitted f ON f.job_id = j.job_id
WHERE  j.done_on >= '2027-02-01'
  AND  j.done_on <  '2027-03-01'
GROUP BY j.job_id, j.customer_id
HAVING COUNT(DISTINCT f.job_id) >= 3;`,
    },
    {
      id: 'b',
      text: 'Grouping by customer_id too splits a job up, so its lock count is too low.',
      sql: `SELECT j.job_id,
       MIN(j.customer_id) AS customer_id
FROM   jobs j
JOIN   locks_fitted f ON f.job_id = j.job_id
WHERE  j.done_on >= '2027-02-01'
  AND  j.done_on <  '2027-03-01'
GROUP BY j.job_id
HAVING COUNT(DISTINCT f.lock_model) >= 3;`,
    },
    {
      id: 'c',
      text: 'Nothing. DISTINCT is there to stop the join from counting a lock twice.',
    },
    {
      id: 'd',
      text: 'DISTINCT counts models, so two locks of one model on a job count once.',
      correct: true,
    },
  ],
  explanation:
    'Each row in locks_fitted is one lock, and each job has one row in jobs, so the join never repeats a lock. COUNT(DISTINCT f.lock_model) counts different models instead of locks. A job where the same model was fitted on several doors gets a count that is too low and can miss the offer. COUNT(*) counts every lock.',
  fixedQuery: `SELECT j.job_id,
       j.customer_id
FROM   jobs j
JOIN   locks_fitted f ON f.job_id = j.job_id
WHERE  j.done_on >= '2027-02-01'
  AND  j.done_on <  '2027-03-01'
GROUP BY j.job_id, j.customer_id
HAVING COUNT(*) >= 3;`,
  whyAi:
    'Models often add DISTINCT inside COUNT after a join to guard against repeats. Here the join creates none, and the column they pick describes the lock instead of identifying it, so real rows are merged.',
  setup: `CREATE TABLE jobs (job_id INTEGER, customer_id INTEGER, done_on TEXT);
INSERT INTO jobs VALUES
  (1, 21, '2027-02-03'),
  (2, 22, '2027-02-11'),
  (3, 23, '2027-02-19'),
  (4, 24, '2027-03-02');
CREATE TABLE locks_fitted (fitting_id INTEGER, job_id INTEGER, lock_model TEXT);
INSERT INTO locks_fitted VALUES
  (1, 1, 'deadbolt'),
  (2, 1, 'mortice'),
  (3, 1, 'padlock'),
  (4, 2, 'deadbolt'),
  (5, 2, 'deadbolt'),
  (6, 2, 'mortice'),
  (7, 3, 'mortice'),
  (8, 3, 'padlock'),
  (9, 4, 'deadbolt'),
  (10, 4, 'mortice'),
  (11, 4, 'padlock');`,
  expected: {
    rows: [
      [1, 21],
      [2, 22],
    ],
  },
}

export default puzzle
