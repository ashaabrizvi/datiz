import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 39,
  publishDate: '2027-02-09',
  difficulty: 'medium',
  bugType: 'null_not_equal',
  status: 'draft',
  title: 'Dental claims to follow up',
  prompt:
    'A dental clinic wants, per insurer, the number of claims to follow up: every claim where the amount paid differs from the amount claimed, including claims the insurer has not paid at all. paid_amount is NULL until the insurer pays. The AI wrote this query.',
  tables: [{ name: 'claims', columns: ['claim_id', 'insurer_id', 'patient_id', 'claimed_amount', 'paid_amount'] }],
  aiQuery: `SELECT insurer_id,
       COUNT(*) AS claims_to_chase
FROM   claims
WHERE  paid_amount <> claimed_amount
GROUP BY insurer_id;`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be COUNT(paid_amount), or unpaid claims are counted too.',
      sql: `SELECT insurer_id, COUNT(paid_amount) AS claims_to_chase FROM claims
WHERE paid_amount <> claimed_amount
GROUP BY insurer_id;`,
    },
    {
      id: 'b',
      text: 'It should test ABS(paid_amount - claimed_amount) > 0 to catch both directions.',
      sql: `SELECT insurer_id, COUNT(*) AS claims_to_chase FROM claims
WHERE ABS(paid_amount - claimed_amount) > 0
GROUP BY insurer_id;`,
    },
    {
      id: 'c',
      text: 'For unpaid claims the <> test compares against NULL, so it is never true.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. The filter keeps every claim where the two amounts differ.',
    },
  ],
  explanation:
    "An unpaid claim has paid_amount NULL, and comparing NULL with claimed_amount gives unknown, not true. WHERE keeps only rows where the test is true, so every unpaid claim is dropped, and an insurer with only unpaid claims disappears from the result. Adding OR paid_amount IS NULL brings those claims back.",
  fixedQuery: `SELECT insurer_id,
       COUNT(*) AS claims_to_chase
FROM   claims
WHERE  paid_amount <> claimed_amount
   OR  paid_amount IS NULL
GROUP BY insurer_id;`,
  whyAi:
    'In most programming languages a missing value is simply "not equal" to a number, and models carry that habit into SQL. Comparing two columns also hides the NULL, since neither side looks like an empty value.',
  setup: `CREATE TABLE claims (claim_id INTEGER, insurer_id INTEGER, patient_id INTEGER, claimed_amount INTEGER, paid_amount INTEGER);
INSERT INTO claims VALUES
  (1, 1, 301, 120, 120),
  (2, 1, 302, 200, 150),
  (3, 1, 303, 90, NULL),
  (4, 2, 304, 300, NULL),
  (5, 2, 305, 80, NULL),
  (6, 3, 306, 150, 100),
  (7, 3, 307, 60, 60),
  (8, 3, 308, 110, 90);`,
  expected: {
    rows: [
      [1, 2],
      [2, 2],
      [3, 2],
    ],
  },
}

export default puzzle
