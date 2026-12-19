import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 15,
  publishDate: '2027-01-15',
  difficulty: 'medium',
  bugType: 'or_without_parentheses',
  status: 'draft',
  title: 'Plants to reorder',
  prompt:
    'A plant shop wants a reorder list: active products in the indoor or succulent category with fewer than 5 units in stock. active is 1 for active and 0 for inactive. The AI wrote this query.',
  tables: [{ name: 'products', columns: ['product_id', 'name', 'category', 'stock', 'active'] }],
  aiQuery: `SELECT product_id,
       name
FROM   products
WHERE  active = 1
  AND  stock < 5
  AND  category = 'indoor'
   OR  category = 'succulent';`,
  options: [
    {
      id: 'a',
      text: 'AND binds before OR, so any succulent passes, whatever its stock or status.',
      correct: true,
    },
    {
      id: 'b',
      text: 'stock < 5 misses items with exactly 5 left, which also need reordering.',
      sql: `SELECT product_id, name FROM products
WHERE active = 1 AND stock <= 5 AND category = 'indoor' OR category = 'succulent';`,
    },
    {
      id: 'c',
      text: "active = 1 should be active = 'true', since the flag is a yes or no value.",
      sql: `SELECT product_id, name FROM products
WHERE active = 'true' AND stock < 5 AND category = 'indoor' OR category = 'succulent';`,
    },
    {
      id: 'd',
      text: 'The category checks need UPPER() on both sides to match reliably.',
      sql: `SELECT product_id, name FROM products
WHERE active = 1 AND stock < 5 AND UPPER(category) = 'INDOOR' OR UPPER(category) = 'SUCCULENT';`,
    },
  ],
  explanation:
    'SQL groups A AND B AND C OR D as (A AND B AND C) OR D. The active and stock checks only apply to indoor plants, so a well stocked or inactive succulent still lands on the list. Put the category check in parentheses, or use IN, so all conditions apply to both categories.',
  fixedQuery: `SELECT product_id,
       name
FROM   products
WHERE  active = 1
  AND  stock < 5
  AND  category IN ('indoor', 'succulent');`,
  whyAi:
    'Models tend to add the filters one by one and tack the second category on at the end. Each line looks correct on its own, so the missing parentheses are easy to overlook.',
  setup: `CREATE TABLE products (product_id INTEGER, name TEXT, category TEXT, stock INTEGER, active INTEGER);
INSERT INTO products VALUES
  (1, 'Fern', 'indoor', 3, 1),
  (2, 'Pothos', 'indoor', 12, 1),
  (3, 'Aloe', 'succulent', 2, 1),
  (4, 'Jade', 'succulent', 9, 1),
  (5, 'Haworthia', 'succulent', 1, 0),
  (6, 'Basil', 'herb', 2, 1),
  (7, 'Calathea', 'indoor', 4, 0),
  (8, 'Echeveria', 'succulent', 4, 1);`,
  expected: {
    rows: [
      [1, 'Fern'],
      [3, 'Aloe'],
      [8, 'Echeveria'],
    ],
  },
}

export default puzzle
