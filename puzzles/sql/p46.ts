import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 46,
  publishDate: '2027-02-16',
  difficulty: 'easy',
  bugType: 'null_arithmetic',
  status: 'draft',
  title: 'Ice cream flavours to restock',
  prompt:
    "The ice cream parlour wants today's restock list: every flavour with less than 5 litres left, showing the litres left. Litres left is opening stock minus litres sold minus litres thrown away. wasted_litres is left empty (NULL) when nothing was thrown away. The AI wrote this query.",
  tables: [{ name: 'stock_counts', columns: ['flavour', 'opening_litres', 'sold_litres', 'wasted_litres'] }],
  aiQuery: `SELECT flavour,
       opening_litres - sold_litres - wasted_litres AS litres_left
FROM   stock_counts
WHERE  opening_litres - sold_litres - wasted_litres < 5;`,
  options: [
    {
      id: 'a',
      text: 'For flavours with no waste the formula gives NULL, so they fail the < 5 test.',
      correct: true,
    },
    {
      id: 'b',
      text: 'The subtraction runs left to right, so sold and wasted need brackets around them.',
      sql: `SELECT flavour, opening_litres - (sold_litres + wasted_litres) AS litres_left
FROM stock_counts
WHERE opening_litres - (sold_litres + wasted_litres) < 5;`,
    },
    {
      id: 'c',
      text: 'Rows with no waste figure are unfinished counts and should be filtered out first.',
      sql: `SELECT flavour, opening_litres - sold_litres - wasted_litres AS litres_left
FROM stock_counts
WHERE wasted_litres IS NOT NULL
  AND opening_litres - sold_litres - wasted_litres < 5;`,
    },
    {
      id: 'd',
      text: 'Nothing. A NULL in a subtraction is treated as zero, so the math still works.',
    },
  ],
  explanation:
    'Any arithmetic with NULL gives NULL. For a flavour with nothing thrown away, litres left comes out as NULL, and NULL < 5 is never true, so the flavour is silently left off the restock list however low it runs. Wrapping the waste in COALESCE(wasted_litres, 0) makes the formula return a number for every flavour.',
  fixedQuery: `SELECT flavour,
       opening_litres - sold_litres - COALESCE(wasted_litres, 0) AS litres_left
FROM   stock_counts
WHERE  opening_litres - sold_litres - COALESCE(wasted_litres, 0) < 5;`,
  whyAi:
    'Models copy the business formula straight into SQL. They read an empty waste value as "no waste", the way a person would, and forget that SQL reads it as "unknown" and carries that through the whole sum.',
  setup: `CREATE TABLE stock_counts (flavour TEXT, opening_litres INTEGER, sold_litres INTEGER, wasted_litres INTEGER);
INSERT INTO stock_counts VALUES
  ('Vanilla', 20, 14, 2),
  ('Pistachio', 12, 9, NULL),
  ('Mango', 15, 6, NULL),
  ('Chocolate', 18, 11, 2),
  ('Lemon', 10, 7, 1),
  ('Hazelnut', 8, 5, NULL);`,
  expected: {
    rows: [
      ['Vanilla', 4],
      ['Pistachio', 3],
      ['Lemon', 2],
      ['Hazelnut', 3],
    ],
  },
}

export default puzzle
