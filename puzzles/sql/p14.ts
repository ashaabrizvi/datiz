import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 14,
  publishDate: '2027-01-14',
  difficulty: 'hard',
  bugType: 'distinct_hides_problem',
  status: 'draft',
  title: 'Payments from active gym members',
  prompt:
    'A gym wants the total amount each member has paid (all payments, any date), but only for members who came to at least one class in December 2026. The AI wrote this query.',
  tables: [
    { name: 'payments', columns: ['payment_id', 'member_id', 'paid_on', 'amount'] },
    { name: 'class_visits', columns: ['visit_id', 'member_id', 'visit_date'] },
  ],
  aiQuery: `SELECT member_id,
       SUM(amount) AS total_paid
FROM (
  SELECT DISTINCT p.member_id, p.amount
  FROM   payments p
  JOIN   class_visits v ON v.member_id = p.member_id
  WHERE  v.visit_date >= '2026-12-01'
    AND  v.visit_date <  '2027-01-01'
) t
GROUP BY member_id;`,
  options: [
    {
      id: 'a',
      text: 'The join already gives one row per payment, so DISTINCT only hides real rows.',
      sql: `SELECT member_id, SUM(amount) AS total_paid
FROM (
  SELECT p.member_id, p.amount
  FROM payments p
  JOIN class_visits v ON v.member_id = p.member_id
  WHERE v.visit_date >= '2026-12-01' AND v.visit_date < '2027-01-01'
) t
GROUP BY member_id;`,
    },
    {
      id: 'b',
      text: 'DISTINCT belongs inside the sum, as SUM(DISTINCT amount) on the join.',
      sql: `SELECT p.member_id, SUM(DISTINCT p.amount) AS total_paid
FROM payments p
JOIN class_visits v ON v.member_id = p.member_id
WHERE v.visit_date >= '2026-12-01' AND v.visit_date < '2027-01-01'
GROUP BY p.member_id;`,
    },
    {
      id: 'c',
      text: 'It needs a LEFT JOIN so payments from members without visits stay.',
      sql: `SELECT member_id, SUM(amount) AS total_paid
FROM (
  SELECT DISTINCT p.member_id, p.amount
  FROM payments p
  LEFT JOIN class_visits v ON v.member_id = p.member_id
  WHERE v.visit_date >= '2026-12-01' AND v.visit_date < '2027-01-01'
) t
GROUP BY member_id;`,
    },
    {
      id: 'd',
      text: 'DISTINCT also merges two real payments of the same amount into one.',
      correct: true,
    },
  ],
  explanation:
    'The join repeats each payment once per December visit, and DISTINCT was added to undo that. But DISTINCT works on member_id and amount only, so a member who paid 40 twice is counted as paying 40 once. Filter members with EXISTS instead, so payments are never repeated and never merged.',
  fixedQuery: `SELECT p.member_id,
       SUM(p.amount) AS total_paid
FROM   payments p
WHERE  EXISTS (
         SELECT 1 FROM class_visits v
         WHERE  v.member_id = p.member_id
           AND  v.visit_date >= '2026-12-01'
           AND  v.visit_date <  '2027-01-01'
       )
GROUP BY p.member_id;`,
  whyAi:
    'When a join produces duplicate rows, models often add DISTINCT as a quick patch. It makes the output look clean without checking which columns actually make a row unique.',
  setup: `CREATE TABLE payments (payment_id INTEGER, member_id INTEGER, paid_on TEXT, amount INTEGER);
INSERT INTO payments VALUES
  (1, 1, '2026-12-01', 40),
  (2, 1, '2026-12-15', 40),
  (3, 2, '2026-12-03', 25),
  (4, 2, '2026-12-20', 30),
  (5, 3, '2026-12-05', 50),
  (6, 4, '2026-12-07', 20),
  (7, 4, '2026-12-21', 20);
CREATE TABLE class_visits (visit_id INTEGER, member_id INTEGER, visit_date TEXT);
INSERT INTO class_visits VALUES
  (1, 1, '2026-12-02'),
  (2, 1, '2026-12-09'),
  (3, 1, '2026-12-16'),
  (4, 2, '2026-12-04'),
  (5, 3, '2026-11-28'),
  (6, 4, '2026-12-08');`,
  expected: {
    rows: [
      [1, 80],
      [2, 55],
      [4, 40],
    ],
  },
}

export default puzzle
