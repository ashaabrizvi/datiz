import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 17,
  publishDate: '2027-01-17',
  difficulty: 'medium',
  bugType: 'wrong_group_by_column',
  status: 'draft',
  title: 'Coffee sold by origin',
  prompt:
    'A coffee roaster wants total kilograms sold per origin country. Countries with no sales can be left out. The AI wrote this query.',
  tables: [
    { name: 'products', columns: ['product_id', 'product_name', 'origin'] },
    { name: 'sales', columns: ['sale_id', 'product_id', 'kg'] },
  ],
  aiQuery: `SELECT p.origin,
       SUM(s.kg) AS total_kg
FROM   sales s
JOIN   products p ON p.product_id = s.product_id
GROUP BY p.product_id, p.origin;`,
  options: [
    {
      id: 'a',
      text: 'SUM(s.kg) should be COUNT(s.kg) to measure how much each origin sold.',
      sql: `SELECT p.origin, COUNT(s.kg) AS total_kg FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.product_id, p.origin;`,
    },
    {
      id: 'b',
      text: 'Products with no sales are dropped, so their country goes missing.',
      sql: `SELECT p.origin, SUM(s.kg) AS total_kg FROM products p
LEFT JOIN sales s ON p.product_id = s.product_id
GROUP BY p.product_id, p.origin;`,
    },
    {
      id: 'c',
      text: 'It needs ORDER BY origin, or rows for one country end up apart.',
      sql: `SELECT p.origin, SUM(s.kg) AS total_kg FROM sales s
JOIN products p ON p.product_id = s.product_id
GROUP BY p.product_id, p.origin
ORDER BY p.origin;`,
    },
    {
      id: 'd',
      text: 'It groups by product too, so a country with two products gets two rows.',
      correct: true,
    },
  ],
  explanation:
    'GROUP BY decides what one output row means. Grouping by product_id makes one row per product, so a country with two products shows up twice with partial totals. Group by origin alone to get one total per country.',
  fixedQuery: `SELECT p.origin,
       SUM(s.kg) AS total_kg
FROM   sales s
JOIN   products p ON p.product_id = s.product_id
GROUP BY p.origin;`,
  whyAi:
    'Models often add the join key to GROUP BY out of habit, to be safe with strict databases. The extra column quietly changes the grain of the result.',
  setup: `CREATE TABLE products (product_id INTEGER, product_name TEXT, origin TEXT);
INSERT INTO products VALUES
  (1, 'House Blend', 'Brazil'),
  (2, 'Morning Roast', 'Brazil'),
  (3, 'Highland', 'Ethiopia'),
  (4, 'Light Lift', 'Ethiopia'),
  (5, 'Volcano Ridge', 'Guatemala');
CREATE TABLE sales (sale_id INTEGER, product_id INTEGER, kg INTEGER);
INSERT INTO sales VALUES
  (1, 1, 5),
  (2, 2, 3),
  (3, 1, 2),
  (4, 3, 4),
  (5, 4, 6),
  (6, 5, 2),
  (7, 3, 1);`,
  expected: {
    rows: [
      ['Brazil', 10],
      ['Ethiopia', 11],
      ['Guatemala', 2],
    ],
  },
}

export default puzzle
