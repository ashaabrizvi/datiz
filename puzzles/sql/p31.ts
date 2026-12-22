import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 31,
  publishDate: '2027-01-31',
  difficulty: 'medium',
  bugType: 'union_vs_union_all',
  status: 'draft',
  title: 'December book revenue',
  prompt:
    'The bookshop keeps till sales and web orders in two tables. Each row is one sale, each sale is in only one table, and the same book often sells at the same price more than once on a day. The owner wants total revenue for December 2026. The AI wrote this query.',
  tables: [
    { name: 'till_sales', columns: ['sale_id', 'sale_date', 'title', 'amount'] },
    { name: 'web_orders', columns: ['order_id', 'order_date', 'title', 'amount'] },
  ],
  aiQuery: `SELECT SUM(amount) AS revenue
FROM (
  SELECT sale_date, title, amount FROM till_sales
  UNION
  SELECT order_date, title, amount FROM web_orders
) AS all_sales
WHERE sale_date >= '2026-12-01'
  AND sale_date <  '2027-01-01';`,
  options: [
    {
      id: 'a',
      text: 'The date filter must sit inside each SELECT, or web orders are not filtered.',
      sql: `SELECT SUM(amount) AS revenue FROM (
  SELECT sale_date, title, amount FROM till_sales WHERE sale_date >= '2026-12-01' AND sale_date < '2027-01-01'
  UNION
  SELECT order_date, title, amount FROM web_orders WHERE order_date >= '2026-12-01' AND order_date < '2027-01-01'
) AS all_sales;`,
    },
    {
      id: 'b',
      text: 'SUM(amount) should be SUM(DISTINCT amount), so no sale is added twice.',
      sql: `SELECT SUM(DISTINCT amount) AS revenue FROM (
  SELECT sale_date, title, amount FROM till_sales
  UNION
  SELECT order_date, title, amount FROM web_orders
) AS all_sales
WHERE sale_date >= '2026-12-01' AND sale_date < '2027-01-01';`,
    },
    {
      id: 'c',
      text: 'UNION drops identical rows, so repeat sales of one book on one day count once.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. UNION is the usual way to stack two tables with matching columns.',
    },
  ],
  explanation:
    'UNION keeps only distinct rows across both inputs and within each one. Two real sales of the same book at the same price on the same day give identical rows, because sale_id is not selected, so all but one are thrown away and revenue comes out too low. Each sale lives in only one table, so there is nothing to remove, and UNION ALL keeps every row.',
  fixedQuery: `SELECT SUM(amount) AS revenue
FROM (
  SELECT sale_date, title, amount FROM till_sales
  UNION ALL
  SELECT order_date, title, amount FROM web_orders
) AS all_sales
WHERE sale_date >= '2026-12-01'
  AND sale_date <  '2027-01-01';`,
  whyAi:
    'UNION is the shorter, more familiar keyword, and "combine without duplicates" sounds like a safe default. Models rarely check whether the selected columns still identify a row once the id is left out.',
  setup: `CREATE TABLE till_sales (sale_id INTEGER, sale_date TEXT, title TEXT, amount INTEGER);
CREATE TABLE web_orders (order_id INTEGER, order_date TEXT, title TEXT, amount INTEGER);
INSERT INTO till_sales VALUES
  (1, '2026-12-03', 'Night Garden', 12),
  (2, '2026-12-03', 'Night Garden', 12),
  (3, '2026-12-05', 'Salt Roads', 15),
  (4, '2026-11-30', 'Salt Roads', 15);
INSERT INTO web_orders VALUES
  (1, '2026-12-03', 'Night Garden', 12),
  (2, '2026-12-10', 'Paper Moons', 9),
  (3, '2027-01-01', 'Paper Moons', 9);`,
  expected: {
    rows: [[60]],
  },
}

export default puzzle
