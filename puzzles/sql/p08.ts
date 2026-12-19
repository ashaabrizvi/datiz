import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 8,
  publishDate: '2027-01-08',
  difficulty: 'medium',
  bugType: 'not_in_with_nulls',
  status: 'draft',
  title: 'Customers with no grooming visits',
  prompt:
    'The dog grooming salon wants a list of registered customers who have never booked an appointment, for a welcome offer. Walk-in appointments are saved with no customer_id. The AI wrote this query.',
  tables: [
    { name: 'customers', columns: ['customer_id', 'name'] },
    { name: 'appointments', columns: ['appointment_id', 'customer_id', 'pet_name', 'appt_date'] },
  ],
  aiQuery: `SELECT customer_id,
       name
FROM   customers
WHERE  customer_id NOT IN (
  SELECT customer_id
  FROM   appointments
);`,
  options: [
    {
      id: 'a',
      text: 'NOT IN compares only the first matching row, so repeat customers slip through.',
      sql: `SELECT customer_id, name FROM customers
WHERE customer_id NOT IN (SELECT customer_id FROM appointments);`,
    },
    {
      id: 'b',
      text: 'The subquery needs DISTINCT, or repeat bookings cause duplicate checks.',
      sql: `SELECT customer_id, name FROM customers
WHERE customer_id NOT IN (SELECT DISTINCT customer_id FROM appointments);`,
    },
    {
      id: 'c',
      text: 'It should INNER JOIN appointments so customers and bookings line up.',
      sql: `SELECT DISTINCT c.customer_id, c.name FROM customers c
JOIN appointments a ON a.customer_id = c.customer_id;`,
    },
    {
      id: 'd',
      text: 'The subquery can return NULL, so every NOT IN check fails.',
      correct: true,
    },
  ],
  explanation:
    'Walk-in appointments are stored with a NULL customer_id. When the subquery returns a NULL, every NOT IN check becomes unknown instead of true, so the query returns no rows at all. NOT EXISTS, or filtering NULLs out of the subquery, gives the customers with no bookings.',
  fixedQuery: `SELECT c.customer_id,
       c.name
FROM   customers c
WHERE  NOT EXISTS (
  SELECT 1
  FROM   appointments a
  WHERE  a.customer_id = c.customer_id
);`,
  whyAi:
    'NOT IN is the most literal translation of "not in the list of people who booked", so models reach for it first. They seldom ask whether the key column can be NULL, because the schema alone does not say.',
  setup: `CREATE TABLE customers (customer_id INTEGER, name TEXT);
INSERT INTO customers VALUES
  (1, 'Rosa'),
  (2, 'Dev'),
  (3, 'Hana'),
  (4, 'Felix'),
  (5, 'Nadia');
CREATE TABLE appointments (appointment_id INTEGER, customer_id INTEGER, pet_name TEXT, appt_date TEXT);
INSERT INTO appointments VALUES
  (100, 1, 'Biscuit', '2026-11-03'),
  (101, 1, 'Biscuit', '2026-12-01'),
  (102, 3, 'Pepper', '2026-11-12'),
  (103, NULL, 'Rufus', '2026-11-20'),
  (104, 5, 'Mochi', '2026-12-05');`,
  expected: {
    rows: [
      [2, 'Dev'],
      [4, 'Felix'],
    ],
  },
}

export default puzzle
