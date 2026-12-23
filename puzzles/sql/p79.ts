import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 79,
  publishDate: '2027-03-20',
  difficulty: 'medium',
  bugType: 'null_arithmetic',
  status: 'draft',
  title: 'Customer spend at the framing shop',
  prompt:
    'A framing shop wants the total each customer has spent across all their jobs: frame, glass and mount prices added together. Every job has a frame. glass_price is NULL when a job had no glass, and mount_price is NULL when it had no mount. The AI wrote this query.',
  tables: [
    { name: 'framing_jobs', columns: ['job_id', 'customer_id', 'frame_price', 'glass_price', 'mount_price'] },
  ],
  aiQuery: `SELECT customer_id,
       SUM(frame_price) + SUM(glass_price) + SUM(mount_price) AS total_spent
FROM   framing_jobs
GROUP BY customer_id;`,
  options: [
    {
      id: 'a',
      text: 'It should be SUM(frame_price + glass_price + mount_price), to add whole jobs.',
      sql: `SELECT customer_id, SUM(frame_price + glass_price + mount_price) AS total_spent
FROM framing_jobs GROUP BY customer_id;`,
    },
    {
      id: 'b',
      text: 'A customer who never had a mount, or never had glass, gets NULL as a total.',
      correct: true,
    },
    {
      id: 'c',
      text: 'Jobs with no glass or no mount are incomplete and should be filtered out first.',
      sql: `SELECT customer_id, SUM(frame_price) + SUM(glass_price) + SUM(mount_price) AS total_spent
FROM framing_jobs WHERE glass_price IS NOT NULL AND mount_price IS NOT NULL
GROUP BY customer_id;`,
    },
    {
      id: 'd',
      text: 'It should group by job_id as well, since the three prices belong to one job.',
      sql: `SELECT customer_id, SUM(frame_price) + SUM(glass_price) + SUM(mount_price) AS total_spent
FROM framing_jobs GROUP BY customer_id, job_id;`,
    },
  ],
  explanation:
    'SUM skips NULLs, so it works while a customer has at least one price in each column. When every mount_price for a customer is NULL, SUM(mount_price) has nothing to add and returns NULL, not 0. Adding that NULL to the other two sums makes the whole total NULL, even though the frames were paid for. The same happens with glass. Wrapping those two sums in COALESCE(..., 0) fixes it.',
  fixedQuery: `SELECT customer_id,
       SUM(frame_price)
         + COALESCE(SUM(glass_price), 0)
         + COALESCE(SUM(mount_price), 0) AS total_spent
FROM   framing_jobs
GROUP BY customer_id;`,
  whyAi:
    'Models know that SUM ignores NULLs and split the formula into three sums to be safe. That handles a mix of filled and empty prices, so it feels solved, and the case where a customer has no values at all in one column is overlooked.',
  setup: `CREATE TABLE framing_jobs (job_id INTEGER, customer_id INTEGER, frame_price INTEGER, glass_price INTEGER, mount_price INTEGER);
INSERT INTO framing_jobs VALUES
  (1, 1, 40, 10, NULL),
  (2, 1, 50, 12, 8),
  (3, 2, 60, 15, NULL),
  (4, 2, 30, NULL, NULL),
  (5, 3, 25, NULL, NULL),
  (6, 4, 70, 20, 10);`,
  expected: {
    rows: [[1, 120], [2, 105], [3, 25], [4, 100]],
  },
}

export default puzzle
