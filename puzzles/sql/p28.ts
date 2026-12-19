import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 28,
  publishDate: '2027-01-28',
  difficulty: 'medium',
  bugType: 'order_by_ties_limit',
  status: 'draft',
  title: 'Top coffees for the November feature',
  prompt:
    'A coffee roaster will feature its three best selling coffees by bags sold in November. A coffee that ties with a featured one must be featured too. The AI wrote this query.',
  tables: [{ name: 'sales', columns: ['sale_id', 'coffee', 'sale_date', 'bags'] }],
  aiQuery: `SELECT coffee,
       SUM(bags) AS bags_sold
FROM   sales
WHERE  sale_date >= '2026-11-01'
  AND  sale_date <  '2026-12-01'
GROUP BY coffee
ORDER BY bags_sold DESC
LIMIT 3;`,
  options: [
    {
      id: 'a',
      text: 'ROW_NUMBER() <= 3 should replace LIMIT, so the ranking is explicit.',
      sql: `WITH t AS (
  SELECT coffee, SUM(bags) AS bags_sold FROM sales
  WHERE sale_date >= '2026-11-01' AND sale_date < '2026-12-01'
  GROUP BY coffee
), r AS (
  SELECT coffee, bags_sold, ROW_NUMBER() OVER (ORDER BY bags_sold DESC) AS rn FROM t
)
SELECT coffee, bags_sold FROM r WHERE rn <= 3;`,
    },
    {
      id: 'b',
      text: 'DESC puts the smallest totals first here; the sort should be ASC.',
      sql: `SELECT coffee, SUM(bags) AS bags_sold FROM sales
WHERE sale_date >= '2026-11-01' AND sale_date < '2026-12-01'
GROUP BY coffee ORDER BY bags_sold ASC LIMIT 3;`,
    },
    {
      id: 'c',
      text: 'Nothing. LIMIT 3 after ORDER BY returns exactly the top three.',
    },
    {
      id: 'd',
      text: 'LIMIT 3 drops one of two coffees tied for third; use RANK() <= 3.',
      correct: true,
    },
  ],
  explanation:
    'Two coffees tie for third place with 28 bags each. LIMIT 3 keeps exactly three rows, so one of the tied coffees is cut, and which one depends on the database. Ranking with RANK() and keeping rank 3 or better returns every tied coffee.',
  fixedQuery: `WITH totals AS (
  SELECT coffee,
         SUM(bags) AS bags_sold
  FROM   sales
  WHERE  sale_date >= '2026-11-01'
    AND  sale_date <  '2026-12-01'
  GROUP BY coffee
), ranked AS (
  SELECT coffee,
         bags_sold,
         RANK() OVER (ORDER BY bags_sold DESC) AS rnk
  FROM   totals
)
SELECT coffee, bags_sold
FROM   ranked
WHERE  rnk <= 3;`,
  whyAi:
    'ORDER BY with LIMIT is the textbook answer to "top N", so models reach for it by reflex. The tie rule in the request is easy to read past because the query looks complete.',
  setup: `CREATE TABLE sales (sale_id INTEGER, coffee TEXT, sale_date TEXT, bags INTEGER);
INSERT INTO sales VALUES
  (1, 'House Blend', '2026-11-02', 25),
  (2, 'House Blend', '2026-11-16', 15),
  (3, 'Night Owl', '2026-11-03', 20),
  (4, 'Night Owl', '2026-11-18', 15),
  (5, 'Sunrise', '2026-11-05', 28),
  (6, 'Valley Dark', '2026-11-07', 18),
  (7, 'Valley Dark', '2026-11-21', 10),
  (8, 'Harbor Decaf', '2026-11-09', 20),
  (9, 'Harbor Decaf', '2026-10-30', 30);`,
  expected: {
    rows: [
      ['House Blend', 40],
      ['Night Owl', 35],
      ['Sunrise', 28],
      ['Valley Dark', 28],
    ],
  },
}

export default puzzle
