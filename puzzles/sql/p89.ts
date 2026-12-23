import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 89,
  publishDate: '2027-03-30',
  difficulty: 'hard',
  bugType: 'rank_vs_row_number',
  status: 'draft',
  title: 'What the last tuning visit came to',
  prompt:
    'A piano tuner is planning repeat visits. For each customer, it wants the name, the number of pianos tuned at their most recent visit and the total fee for that visit. Each row in tunings is one piano tuned once. All pianos tuned for a customer on one date are one visit. Customers with no tunings can be left out. The AI wrote this query.',
  tables: [
    { name: 'customers', columns: ['customer_id', 'customer_name'] },
    { name: 'tunings', columns: ['tuning_id', 'customer_id', 'piano_id', 'tuned_on', 'fee'] },
  ],
  aiQuery: `WITH numbered AS (
  SELECT customer_id,
         fee,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY tuned_on DESC
         ) AS rn
  FROM   tunings
)
SELECT c.customer_name,
       COUNT(*)   AS pianos,
       SUM(n.fee) AS visit_fee
FROM   numbered n
JOIN   customers c ON c.customer_id = n.customer_id
WHERE  n.rn = 1
GROUP BY c.customer_id, c.customer_name;`,
  options: [
    {
      id: 'a',
      text: "The window's ORDER BY also needs tuning_id DESC, so that rn = 1 marks the last visit.",
      sql: `WITH numbered AS (
  SELECT customer_id,
         fee,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY tuned_on DESC, tuning_id DESC
         ) AS rn
  FROM   tunings
)
SELECT c.customer_name,
       COUNT(*)   AS pianos,
       SUM(n.fee) AS visit_fee
FROM   numbered n
JOIN   customers c ON c.customer_id = n.customer_id
WHERE  n.rn = 1
GROUP BY c.customer_id, c.customer_name;`,
    },
    {
      id: 'b',
      text: 'PARTITION BY should include tuned_on, so that each visit is numbered separately.',
      sql: `WITH numbered AS (
  SELECT customer_id,
         fee,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id, tuned_on
           ORDER BY tuned_on DESC
         ) AS rn
  FROM   tunings
)
SELECT c.customer_name,
       COUNT(*)   AS pianos,
       SUM(n.fee) AS visit_fee
FROM   numbered n
JOIN   customers c ON c.customer_id = n.customer_id
WHERE  n.rn = 1
GROUP BY c.customer_id, c.customer_name;`,
    },
    {
      id: 'c',
      text: 'ROW_NUMBER() gives 1 to a single row, so only one piano from the visit is kept.',
      correct: true,
    },
    {
      id: 'd',
      text: 'The outer GROUP BY needs the visit date too, or fees from older visits are added in.',
      sql: `WITH numbered AS (
  SELECT customer_id,
         tuned_on,
         fee,
         ROW_NUMBER() OVER (
           PARTITION BY customer_id
           ORDER BY tuned_on DESC
         ) AS rn
  FROM   tunings
)
SELECT c.customer_name,
       COUNT(*)   AS pianos,
       SUM(n.fee) AS visit_fee
FROM   numbered n
JOIN   customers c ON c.customer_id = n.customer_id
WHERE  n.rn = 1
GROUP BY c.customer_id, c.customer_name, n.tuned_on;`,
    },
  ],
  explanation:
    "ROW_NUMBER() gives every row in a partition a different number, even when the dates are equal. If several pianos were tuned on a customer's latest date, only one of those rows gets 1, and the filter drops the others. The piano count is then always 1 and the fee can be too low. RANK() gives all rows on the latest date the same rank 1, so the whole visit is kept.",
  fixedQuery: `WITH numbered AS (
  SELECT customer_id,
         fee,
         RANK() OVER (
           PARTITION BY customer_id
           ORDER BY tuned_on DESC
         ) AS rn
  FROM   tunings
)
SELECT c.customer_name,
       COUNT(*)   AS pianos,
       SUM(n.fee) AS visit_fee
FROM   numbered n
JOIN   customers c ON c.customer_id = n.customer_id
WHERE  n.rn = 1
GROUP BY c.customer_id, c.customer_name;`,
  whyAi:
    'ROW_NUMBER() with a filter on 1 is the usual pattern for "latest per customer", and it is right when the latest thing is one row. Models reuse it without noticing that here a visit can be several rows.',
  setup: `CREATE TABLE customers (customer_id INTEGER, customer_name TEXT);
INSERT INTO customers VALUES
  (1, 'Elm Street School'),
  (2, 'Riverside Hall'),
  (3, 'Corner Theatre');
CREATE TABLE tunings (tuning_id INTEGER, customer_id INTEGER, piano_id INTEGER, tuned_on TEXT, fee INTEGER);
INSERT INTO tunings VALUES
  (1, 1, 11, '2026-09-14', 80),
  (2, 1, 12, '2026-09-14', 80),
  (3, 2, 21, '2026-10-02', 95),
  (4, 1, 11, '2027-02-15', 85),
  (5, 1, 12, '2027-02-15', 85),
  (6, 1, 13, '2027-02-15', 110),
  (7, 3, 31, '2026-11-20', 90),
  (8, 2, 21, '2027-03-01', 100);`,
  expected: {
    rows: [
      ['Elm Street School', 3, 280],
      ['Riverside Hall', 1, 100],
      ['Corner Theatre', 1, 90],
    ],
  },
}

export default puzzle
