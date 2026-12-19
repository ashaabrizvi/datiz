import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 19,
  publishDate: '2027-01-19',
  difficulty: 'hard',
  bugType: 'join_fanout_double_count',
  status: 'draft',
  title: 'Bakery sales and waste',
  prompt:
    'A bakery chain wants one row per store with total sales and total cost of thrown away stock, showing 0 where a store has none. The AI wrote this query.',
  tables: [
    { name: 'stores', columns: ['store_id', 'store_name'] },
    { name: 'sales', columns: ['sale_id', 'store_id', 'amount'] },
    { name: 'waste', columns: ['waste_id', 'store_id', 'cost'] },
  ],
  aiQuery: `SELECT st.store_id,
       COALESCE(SUM(s.amount), 0) AS total_sales,
       COALESCE(SUM(w.cost), 0)   AS total_waste
FROM   stores st
LEFT JOIN sales s ON s.store_id = st.store_id
LEFT JOIN waste w ON w.store_id = st.store_id
GROUP BY st.store_id;`,
  options: [
    {
      id: 'a',
      text: 'Both joins should be INNER JOIN, so stores with no waste add no blank rows.',
      sql: `SELECT st.store_id, COALESCE(SUM(s.amount), 0) AS total_sales, COALESCE(SUM(w.cost), 0) AS total_waste
FROM stores st
JOIN sales s ON s.store_id = st.store_id
JOIN waste w ON w.store_id = st.store_id
GROUP BY st.store_id;`,
    },
    {
      id: 'b',
      text: 'The totals should use SUM(DISTINCT ...) on both columns to drop the repeats.',
      sql: `SELECT st.store_id, COALESCE(SUM(DISTINCT s.amount), 0) AS total_sales, COALESCE(SUM(DISTINCT w.cost), 0) AS total_waste
FROM stores st
LEFT JOIN sales s ON s.store_id = st.store_id
LEFT JOIN waste w ON w.store_id = st.store_id
GROUP BY st.store_id;`,
    },
    {
      id: 'c',
      text: 'Every sale row is paired with every waste row, so both totals get multiplied.',
      correct: true,
    },
    {
      id: 'd',
      text: 'COALESCE belongs inside SUM, as SUM(COALESCE(w.cost, 0)), to treat gaps as 0.',
      sql: `SELECT st.store_id, SUM(COALESCE(s.amount, 0)) AS total_sales, SUM(COALESCE(w.cost, 0)) AS total_waste
FROM stores st
LEFT JOIN sales s ON s.store_id = st.store_id
LEFT JOIN waste w ON w.store_id = st.store_id
GROUP BY st.store_id;`,
    },
  ],
  explanation:
    'Sales and waste are both many rows per store, and joining both to stores pairs every sale with every waste entry. A store with 2 sales and 3 waste entries gets 6 rows, so sales are tripled and waste is doubled. Total each table on its own first, then join the totals to stores.',
  fixedQuery: `WITH s AS (
  SELECT store_id, SUM(amount) AS total_sales
  FROM   sales
  GROUP BY store_id
),
w AS (
  SELECT store_id, SUM(cost) AS total_waste
  FROM   waste
  GROUP BY store_id
)
SELECT st.store_id,
       COALESCE(s.total_sales, 0) AS total_sales,
       COALESCE(w.total_waste, 0) AS total_waste
FROM   stores st
LEFT JOIN s ON s.store_id = st.store_id
LEFT JOIN w ON w.store_id = st.store_id;`,
  whyAi:
    'Models build one query with a join per table the request names, then aggregate at the end. With two one to many joins, the row count multiplies, and the query still looks tidy.',
  setup: `CREATE TABLE stores (store_id INTEGER, store_name TEXT);
INSERT INTO stores VALUES
  (1, 'Harbor'),
  (2, 'Old Town'),
  (3, 'Station');
CREATE TABLE sales (sale_id INTEGER, store_id INTEGER, amount INTEGER);
INSERT INTO sales VALUES
  (1, 1, 100),
  (2, 1, 150),
  (3, 2, 200),
  (4, 2, 60),
  (5, 2, 60),
  (6, 3, 90);
CREATE TABLE waste (waste_id INTEGER, store_id INTEGER, cost INTEGER);
INSERT INTO waste VALUES
  (1, 1, 10),
  (2, 1, 5),
  (3, 1, 8),
  (4, 2, 12);`,
  expected: {
    rows: [
      [1, 250, 23],
      [2, 320, 12],
      [3, 90, 0],
    ],
  },
}

export default puzzle
