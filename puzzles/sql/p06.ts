import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 6,
  publishDate: '2027-01-06',
  difficulty: 'easy',
  bugType: 'where_vs_having',
  status: 'draft',
  title: 'Premium session revenue',
  prompt:
    'The gym wants revenue per trainer, counting only personal training sessions priced at 50 or more. The AI wrote this query.',
  tables: [{ name: 'pt_sessions', columns: ['session_id', 'trainer', 'session_date', 'price'] }],
  aiQuery: `SELECT trainer,
       SUM(price) AS revenue
FROM   pt_sessions
GROUP BY trainer
HAVING SUM(price) >= 50;`,
  options: [
    {
      id: 'a',
      text: 'The price check runs on each trainer total, not on each session.',
      correct: true,
    },
    {
      id: 'b',
      text: 'SUM(price) should be MAX(price), since the rule is about single sessions.',
      sql: `SELECT trainer, MAX(price) AS revenue FROM pt_sessions
GROUP BY trainer HAVING SUM(price) >= 50;`,
    },
    {
      id: 'c',
      text: 'HAVING should use > 50, since "or more" leaves out exactly 50.',
      sql: `SELECT trainer, SUM(price) AS revenue FROM pt_sessions
GROUP BY trainer HAVING SUM(price) > 50;`,
    },
    {
      id: 'd',
      text: 'GROUP BY should include price, so each price level is totalled.',
      sql: `SELECT trainer, SUM(price) AS revenue FROM pt_sessions
GROUP BY trainer, price HAVING SUM(price) >= 50;`,
    },
  ],
  explanation:
    'HAVING filters groups after they are summed, so it asks whether a trainer earned 50 in total. Cheap sessions are still added into the revenue, and a trainer with only cheap sessions can pass the check. The rule is about single sessions, so it belongs in WHERE, before the grouping.',
  fixedQuery: `SELECT trainer,
       SUM(price) AS revenue
FROM   pt_sessions
WHERE  price >= 50
GROUP BY trainer;`,
  whyAi:
    'When a request mixes a total with a threshold, models often attach the threshold to the aggregate. "Revenue" and "50 or more" sit close together in the sentence, so the check lands on SUM(price).',
  setup: `CREATE TABLE pt_sessions (session_id INTEGER, trainer TEXT, session_date TEXT, price INTEGER);
INSERT INTO pt_sessions VALUES
  (1, 'Kai', '2026-11-03', 60),
  (2, 'Kai', '2026-11-05', 30),
  (3, 'Kai', '2026-11-09', 50),
  (4, 'Lena', '2026-11-04', 40),
  (5, 'Lena', '2026-11-11', 20),
  (6, 'Omar', '2026-11-06', 80),
  (7, 'Omar', '2026-11-12', 45);`,
  expected: {
    rows: [
      ['Kai', 110],
      ['Omar', 80],
    ],
  },
}

export default puzzle
