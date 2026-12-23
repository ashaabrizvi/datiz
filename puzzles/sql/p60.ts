import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 60,
  publishDate: '2027-03-01',
  difficulty: 'easy',
  bugType: 'like_wildcard_too_wide',
  status: 'draft',
  title: 'January sales of one cheese',
  prompt:
    "A cheese shop numbers its cheeses C1 to C24. Every sale records a batch_code, which is the cheese number, a dash and the batch number, such as 'C7-031'. The shop wants the total kilograms of cheese C1 sold in January 2027. The AI wrote this query.",
  tables: [
    { name: 'sales', columns: ['sale_id', 'batch_code', 'sold_on', 'kilograms'] },
  ],
  aiQuery: `SELECT SUM(kilograms) AS c1_kilograms
FROM   sales
WHERE  batch_code LIKE 'C1%'
  AND  sold_on >= '2027-01-01'
  AND  sold_on <  '2027-02-01';`,
  options: [
    {
      id: 'a',
      text: "The pattern 'C1%' also fits C10 to C19, so other cheeses are added in.",
      correct: true,
    },
    {
      id: 'b',
      text: "The pattern should be 'C1_%', so that the _ stands for the dash after C1.",
      sql: `SELECT SUM(kilograms) AS c1_kilograms FROM sales
WHERE batch_code LIKE 'C1_%' AND sold_on >= '2027-01-01' AND sold_on < '2027-02-01';`,
    },
    {
      id: 'c',
      text: "The test should be batch_code = 'C1', as LIKE is meant for partial names.",
      sql: `SELECT SUM(kilograms) AS c1_kilograms FROM sales
WHERE batch_code = 'C1' AND sold_on >= '2027-01-01' AND sold_on < '2027-02-01';`,
    },
    {
      id: 'd',
      text: "The pattern should be '%C1%', or some of the batches of C1 are missed.",
      sql: `SELECT SUM(kilograms) AS c1_kilograms FROM sales
WHERE batch_code LIKE '%C1%' AND sold_on >= '2027-01-01' AND sold_on < '2027-02-01';`,
    },
  ],
  explanation:
    "The % matches any text at all, including more digits. 'C1%' therefore matches every batch of C1, but also batches of C10 to C19, and their kilograms go into the total. Putting the dash in the pattern, 'C1-%', marks where the cheese number ends, so only C1 batches match.",
  fixedQuery: `SELECT SUM(kilograms) AS c1_kilograms
FROM   sales
WHERE  batch_code LIKE 'C1-%'
  AND  sold_on >= '2027-01-01'
  AND  sold_on <  '2027-02-01';`,
  whyAi:
    'A model turns "codes for C1" into "starts with C1" and adds a %. That works while every code has the same length, and nothing in the query shows that longer numbers share the same first characters.',
  setup: `CREATE TABLE sales (sale_id INTEGER, batch_code TEXT, sold_on TEXT, kilograms INTEGER);
INSERT INTO sales VALUES
  (1, 'C1-031', '2027-01-05', 4),
  (2, 'C1-032', '2027-01-19', 6),
  (3, 'C12-008', '2027-01-11', 9),
  (4, 'C2-114', '2027-01-12', 3),
  (5, 'C18-002', '2027-01-28', 5),
  (6, 'C1-030', '2026-12-30', 7),
  (7, 'C21-040', '2027-01-15', 2),
  (8, 'C1-033', '2027-01-31', 1);`,
  expected: {
    rows: [
      [11],
    ],
  },
}

export default puzzle
