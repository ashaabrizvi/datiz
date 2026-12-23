import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 70,
  publishDate: '2027-03-11',
  difficulty: 'easy',
  bugType: 'or_without_parentheses',
  status: 'draft',
  title: 'Thank you gifts at the toy shop',
  prompt:
    'A toy shop is sending a gift to customers who spent at least 200 in total or made at least 5 purchases in 2026. A customer who returned anything gets no gift. The table has one row per purchase made in 2026, and returned is 1 if it was returned and 0 if not. The AI wrote this query.',
  tables: [{ name: 'purchases_2026', columns: ['purchase_id', 'customer_id', 'amount', 'returned'] }],
  aiQuery: `SELECT customer_id
FROM   purchases_2026
GROUP BY customer_id
HAVING SUM(amount) >= 200
    OR COUNT(*) >= 5
   AND SUM(returned) = 0;`,
  options: [
    {
      id: 'a',
      text: 'AND binds before OR, so a big spender who returned a toy still gets a gift.',
      correct: true,
    },
    {
      id: 'b',
      text: 'SUM(returned) = 0 should be COUNT(returned) = 0, to count returned toys.',
      sql: `SELECT customer_id FROM purchases_2026
GROUP BY customer_id
HAVING SUM(amount) >= 200 OR COUNT(*) >= 5 AND COUNT(returned) = 0;`,
    },
    {
      id: 'c',
      text: 'The returned check belongs in WHERE, so returned toys never reach the totals.',
      sql: `SELECT customer_id FROM purchases_2026
WHERE returned = 0
GROUP BY customer_id
HAVING SUM(amount) >= 200 OR COUNT(*) >= 5;`,
    },
    {
      id: 'd',
      text: 'HAVING can only test totals that are also listed in SELECT, so add them there.',
      sql: `SELECT customer_id, SUM(amount), COUNT(*), SUM(returned) FROM purchases_2026
GROUP BY customer_id
HAVING SUM(amount) >= 200 OR COUNT(*) >= 5 AND SUM(returned) = 0;`,
    },
  ],
  explanation:
    'HAVING follows the same rule as WHERE: AND is evaluated before OR. The query keeps anyone who spent 200 or more, OR anyone with 5 purchases and no returns. The returns check never touches the big spenders. Parentheses around the two ways to qualify make the check apply to both.',
  fixedQuery: `SELECT customer_id
FROM   purchases_2026
GROUP BY customer_id
HAVING (SUM(amount) >= 200
        OR COUNT(*) >= 5)
   AND SUM(returned) = 0;`,
  whyAi:
    'Models tend to translate the rules one at a time and add the exception as a last line. In plain English an exception at the end covers everything before it, but in SQL it only joins the condition next to it.',
  setup: `CREATE TABLE purchases_2026 (purchase_id INTEGER, customer_id INTEGER, amount INTEGER, returned INTEGER);
INSERT INTO purchases_2026 VALUES
  (1, 1, 150, 0),
  (2, 1, 90, 0),
  (3, 2, 210, 0),
  (4, 2, 25, 1),
  (5, 3, 12, 0),
  (6, 3, 18, 0),
  (7, 3, 9, 0),
  (8, 3, 22, 0),
  (9, 3, 15, 0),
  (10, 4, 14, 0),
  (11, 4, 11, 0),
  (12, 4, 16, 1),
  (13, 4, 20, 0),
  (14, 4, 8, 0),
  (15, 5, 60, 0);`,
  expected: {
    rows: [[1], [3]],
  },
}

export default puzzle
