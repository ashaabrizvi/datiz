import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 73,
  publishDate: '2027-03-14',
  difficulty: 'easy',
  bugType: 'case_branch_order',
  status: 'draft',
  title: 'Entry fees at the climbing wall',
  prompt:
    'A climbing wall charges 12 for entry. Climbers under 16 pay 8, except that under 5s get in free. age is in whole years and is always filled in. The wall wants the total entry fees for each day. The AI wrote this query.',
  tables: [{ name: 'entries', columns: ['entry_id', 'entry_date', 'age'] }],
  aiQuery: `SELECT entry_date,
       SUM(CASE WHEN age < 16 THEN 8
                WHEN age < 5  THEN 0
                ELSE 12
           END) AS fees
FROM   entries
GROUP BY entry_date;`,
  options: [
    {
      id: 'a',
      text: 'SUM cannot add up a CASE directly; the fee needs its own subquery first.',
      sql: `SELECT entry_date, SUM(fee) AS fees FROM (
  SELECT entry_date, CASE WHEN age < 16 THEN 8 WHEN age < 5 THEN 0 ELSE 12 END AS fee
  FROM entries
) f
GROUP BY entry_date;`,
    },
    {
      id: 'b',
      text: 'CASE stops at the first match, so a 3 year old is charged 8 and not 0.',
      correct: true,
    },
    {
      id: 'c',
      text: 'ELSE 12 should be WHEN age >= 16 THEN 12, or some children pay 12.',
      sql: `SELECT entry_date,
  SUM(CASE WHEN age < 16 THEN 8 WHEN age < 5 THEN 0 WHEN age >= 16 THEN 12 END) AS fees
FROM entries GROUP BY entry_date;`,
    },
    {
      id: 'd',
      text: 'GROUP BY must also list age, since the CASE uses it to set the fee.',
      sql: `SELECT entry_date,
  SUM(CASE WHEN age < 16 THEN 8 WHEN age < 5 THEN 0 ELSE 12 END) AS fees
FROM entries GROUP BY entry_date, age;`,
    },
  ],
  explanation:
    'CASE checks its branches from top to bottom and uses the first one that is true. Every age under 5 is also under 16, so the first branch catches those children and the free entry branch is never reached. Putting the narrower test, age < 5, first gives each climber the right fee.',
  fixedQuery: `SELECT entry_date,
       SUM(CASE WHEN age < 5  THEN 0
                WHEN age < 16 THEN 8
                ELSE 12
           END) AS fees
FROM   entries
GROUP BY entry_date;`,
  whyAi:
    'Models often write the branches in the order the price list gives them, with the exception last. A person reads an exception as overriding the rule before it, but CASE never goes back once a branch has matched.',
  setup: `CREATE TABLE entries (entry_id INTEGER, entry_date TEXT, age INTEGER);
INSERT INTO entries VALUES
  (1, '2027-02-20', 34),
  (2, '2027-02-20', 3),
  (3, '2027-02-20', 9),
  (4, '2027-02-20', 16),
  (5, '2027-02-21', 27),
  (6, '2027-02-21', 5),
  (7, '2027-02-21', 4),
  (8, '2027-02-21', 2),
  (9, '2027-02-22', 41),
  (10, '2027-02-22', 15);`,
  expected: {
    rows: [
      ['2027-02-20', 32],
      ['2027-02-21', 20],
      ['2027-02-22', 20],
    ],
  },
}

export default puzzle
