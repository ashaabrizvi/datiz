import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 30,
  publishDate: '2027-01-30',
  difficulty: 'hard',
  bugType: 'wrong_group_by_column',
  status: 'draft',
  title: 'Tea house spend by home city',
  prompt:
    'The tea house chain wants total spend grouped by the city where each customer lives, to plan local mailings. Customers often buy in shops outside their own city. The AI wrote this query.',
  tables: [
    { name: 'customers', columns: ['customer_id', 'city'] },
    { name: 'shops', columns: ['shop_id', 'city'] },
    { name: 'orders', columns: ['order_id', 'customer_id', 'shop_id', 'amount'] },
  ],
  aiQuery: `SELECT s.city,
       SUM(o.amount) AS total_spend
FROM   orders o
JOIN   customers c ON c.customer_id = o.customer_id
JOIN   shops s     ON s.shop_id = o.shop_id
GROUP BY s.city;`,
  options: [
    {
      id: 'a',
      text: 'It groups by the city of the shop, not the city where the customer lives.',
      correct: true,
    },
    {
      id: 'b',
      text: 'The shops join repeats orders, so it needs SUM(DISTINCT o.amount).',
      sql: `SELECT s.city, SUM(DISTINCT o.amount) AS total_spend FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN shops s ON s.shop_id = o.shop_id
GROUP BY s.city;`,
    },
    {
      id: 'c',
      text: 'GROUP BY should list both s.city and c.city, so each place is shown.',
      sql: `SELECT s.city, c.city, SUM(o.amount) AS total_spend FROM orders o
JOIN customers c ON c.customer_id = o.customer_id
JOIN shops s ON s.shop_id = o.shop_id
GROUP BY s.city, c.city;`,
    },
    {
      id: 'd',
      text: 'The customers join should be a LEFT JOIN, or guest orders are lost.',
      sql: `SELECT s.city, SUM(o.amount) AS total_spend FROM orders o
LEFT JOIN customers c ON c.customer_id = o.customer_id
JOIN shops s ON s.shop_id = o.shop_id
GROUP BY s.city;`,
    },
  ],
  explanation:
    'Both customers and shops have a column called city. The query groups by s.city, so spend is credited to the shop where the order was placed. The request is about where the customer lives, so it must select and group by c.city. The totals look plausible, which makes the swap hard to notice.',
  fixedQuery: `SELECT c.city,
       SUM(o.amount) AS total_spend
FROM   orders o
JOIN   customers c ON c.customer_id = o.customer_id
GROUP BY c.city;`,
  whyAi:
    'When two joined tables share a column name, a model picks one by habit, often from the last table it joined. Without a check against the request, the wrong city column looks just as valid.',
  setup: `CREATE TABLE customers (customer_id INTEGER, city TEXT);
INSERT INTO customers VALUES
  (1, 'Lakeside'),
  (2, 'Lakeside'),
  (3, 'Hillview'),
  (4, 'Riverton'),
  (5, 'Hillview');
CREATE TABLE shops (shop_id INTEGER, city TEXT);
INSERT INTO shops VALUES
  (1, 'Lakeside'),
  (2, 'Hillview'),
  (3, 'Riverton');
CREATE TABLE orders (order_id INTEGER, customer_id INTEGER, shop_id INTEGER, amount INTEGER);
INSERT INTO orders VALUES
  (1, 1, 1, 20),
  (2, 1, 2, 30),
  (3, 2, 1, 15),
  (4, 3, 2, 40),
  (5, 3, 3, 10),
  (6, 4, 3, 25),
  (7, 5, 1, 35),
  (8, 4, 2, 5);`,
  expected: {
    rows: [
      ['Hillview', 85],
      ['Lakeside', 65],
      ['Riverton', 30],
    ],
  },
}

export default puzzle
