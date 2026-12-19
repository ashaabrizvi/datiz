import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 13,
  publishDate: '2027-01-13',
  difficulty: 'easy',
  bugType: 'order_by_ties_limit',
  status: 'draft',
  title: 'Top coffee buyers',
  prompt:
    'A coffee roaster wants its top 3 customers by bags bought, to send them a thank you gift. Anyone tied for a top 3 spot should get a gift too. The AI wrote this query.',
  tables: [{ name: 'loyalty', columns: ['customer_id', 'bags_bought'] }],
  aiQuery: `SELECT customer_id,
       bags_bought
FROM   loyalty
ORDER BY bags_bought DESC
LIMIT 3;`,
  options: [
    {
      id: 'a',
      text: 'ORDER BY should be ASC, so the biggest buyers are listed first.',
      sql: `SELECT customer_id, bags_bought FROM loyalty
ORDER BY bags_bought ASC
LIMIT 3;`,
    },
    {
      id: 'b',
      text: 'Nothing. LIMIT 3 after a descending sort returns the top three.',
    },
    {
      id: 'c',
      text: 'LIMIT 3 stops at three rows, so customers tied for third are cut.',
      correct: true,
    },
    {
      id: 'd',
      text: 'It should use LIMIT 4 to leave room for one tied customer.',
      sql: `SELECT customer_id, bags_bought FROM loyalty
ORDER BY bags_bought DESC
LIMIT 4;`,
    },
  ],
  explanation:
    'Three customers share third place with 9 bags. LIMIT 3 keeps exactly three rows, so two of them are dropped, and which two depends on the database. Ranking with RANK() and keeping rank 3 or better includes every tied customer.',
  fixedQuery: `WITH ranked AS (
  SELECT customer_id,
         bags_bought,
         RANK() OVER (ORDER BY bags_bought DESC) AS rnk
  FROM   loyalty
)
SELECT customer_id,
       bags_bought
FROM   ranked
WHERE  rnk <= 3
ORDER BY bags_bought DESC;`,
  whyAi:
    'ORDER BY plus LIMIT is the most common "top N" pattern in training data. Models apply it without checking whether the request says what to do with ties.',
  setup: `CREATE TABLE loyalty (customer_id INTEGER, bags_bought INTEGER);
INSERT INTO loyalty VALUES
  (101, 14),
  (102, 9),
  (103, 12),
  (104, 9),
  (105, 6),
  (106, 9),
  (107, 3);`,
  expected: {
    rows: [
      [101, 14],
      [103, 12],
      [102, 9],
      [104, 9],
      [106, 9],
    ],
  },
}

export default puzzle
