import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 65,
  publishDate: '2027-03-06',
  difficulty: 'hard',
  bugType: 'exists_not_correlated',
  status: 'draft',
  title: 'Power tool safety notice',
  prompt:
    "A tool hire shop wants to send a safety notice to every customer who has a power tool out on hire right now. Power tools have category 'power' in the tools table. returned_on is NULL while a tool is still out. The AI wrote this query.",
  tables: [
    { name: 'customers', columns: ['customer_id', 'customer_name'] },
    { name: 'tools', columns: ['tool_id', 'tool_name', 'category'] },
    { name: 'hires', columns: ['hire_id', 'customer_id', 'tool_id', 'hired_on', 'returned_on'] },
  ],
  aiQuery: `SELECT c.customer_id,
       c.customer_name
FROM   customers c
WHERE  EXISTS (
  SELECT 1
  FROM   hires h
  JOIN   tools t ON t.tool_id = h.tool_id
  WHERE  h.customer_id = customer_id
    AND  t.category = 'power'
    AND  h.returned_on IS NULL
);`,
  options: [
    {
      id: 'a',
      text: 'The bare customer_id means h.customer_id, so the check is the same for every customer.',
      correct: true,
    },
    {
      id: 'b',
      text: 'The subquery should select h.customer_id, since SELECT 1 gives EXISTS nothing to match.',
      sql: `SELECT c.customer_id, c.customer_name
FROM customers c
WHERE EXISTS (
  SELECT h.customer_id
  FROM hires h JOIN tools t ON t.tool_id = h.tool_id
  WHERE h.customer_id = customer_id AND t.category = 'power' AND h.returned_on IS NULL
);`,
    },
    {
      id: 'c',
      text: 'The outer query needs DISTINCT, or a customer with two power tools out is listed twice.',
      sql: `SELECT DISTINCT c.customer_id, c.customer_name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM hires h JOIN tools t ON t.tool_id = h.tool_id
  WHERE h.customer_id = customer_id AND t.category = 'power' AND h.returned_on IS NULL
);`,
    },
    {
      id: 'd',
      text: 'The subquery needs LIMIT 1, since EXISTS expects a single row back for each customer.',
      sql: `SELECT c.customer_id, c.customer_name
FROM customers c
WHERE EXISTS (
  SELECT 1
  FROM hires h JOIN tools t ON t.tool_id = h.tool_id
  WHERE h.customer_id = customer_id AND t.category = 'power' AND h.returned_on IS NULL
  LIMIT 1
);`,
    },
  ],
  explanation:
    "Inside a subquery, a column name with no alias is looked up in the subquery's own tables first. hires has a customer_id, so h.customer_id = customer_id compares the column with itself. The subquery is no longer tied to the outer customer. As soon as anyone has a power tool out, EXISTS is true for every customer and they all get the notice. Writing c.customer_id links the check to the customer being tested.",
  fixedQuery: `SELECT c.customer_id,
       c.customer_name
FROM   customers c
WHERE  EXISTS (
  SELECT 1
  FROM   hires h
  JOIN   tools t ON t.tool_id = h.tool_id
  WHERE  h.customer_id = c.customer_id
    AND  t.category = 'power'
    AND  h.returned_on IS NULL
);`,
  whyAi:
    'Models usually write the link between the two queries, but can drop the alias on one side. The line still reads as "the hire belongs to this customer", the database raises no error, and the result is a normal looking list.',
  setup: `CREATE TABLE customers (customer_id INTEGER, customer_name TEXT);
INSERT INTO customers VALUES
  (1, 'Farah'),
  (2, 'Nils'),
  (3, 'Joana'),
  (4, 'Kwame'),
  (5, 'Edie');
CREATE TABLE tools (tool_id INTEGER, tool_name TEXT, category TEXT);
INSERT INTO tools VALUES
  (10, 'Circular saw', 'power'),
  (11, 'Hammer drill', 'power'),
  (12, 'Step ladder', 'access'),
  (13, 'Floor sander', 'power');
CREATE TABLE hires (hire_id INTEGER, customer_id INTEGER, tool_id INTEGER, hired_on TEXT, returned_on TEXT);
INSERT INTO hires VALUES
  (1, 1, 10, '2027-03-01', NULL),
  (2, 1, 11, '2027-03-02', NULL),
  (3, 2, 13, '2027-02-10', '2027-02-12'),
  (4, 3, 12, '2027-03-03', NULL),
  (5, 4, 13, '2027-03-04', NULL),
  (6, 4, 12, '2027-01-15', '2027-01-16');`,
  expected: {
    rows: [
      [1, 'Farah'],
      [4, 'Kwame'],
    ],
  },
}

export default puzzle
