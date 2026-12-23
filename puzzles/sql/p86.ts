import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 86,
  publishDate: '2027-03-27',
  difficulty: 'easy',
  bugType: 'wrong_group_by_column',
  status: 'draft',
  title: 'Solar capacity per customer',
  prompt:
    'A solar installer wants the total kilowatts it has installed for each customer: one row per customer, showing the name and the total. A customer can have several installs. customer_id is unique, but customer_name is not. Customers with no installs can be left out. The AI wrote this query.',
  tables: [
    { name: 'customers', columns: ['customer_id', 'customer_name'] },
    { name: 'installs', columns: ['install_id', 'customer_id', 'kilowatts'] },
  ],
  aiQuery: `SELECT c.customer_name,
       SUM(i.kilowatts) AS total_kw
FROM   installs i
JOIN   customers c ON c.customer_id = i.customer_id
GROUP BY c.customer_name;`,
  options: [
    {
      id: 'a',
      text: 'The join repeats customers with several installs, so their kilowatts count twice.',
      sql: `SELECT c.customer_name,
       SUM(DISTINCT i.kilowatts) AS total_kw
FROM   installs i
JOIN   customers c ON c.customer_id = i.customer_id
GROUP BY c.customer_name;`,
    },
    {
      id: 'b',
      text: 'It groups by name, so two customers with the same name are added into one row.',
      correct: true,
    },
    {
      id: 'c',
      text: 'kilowatts should be in GROUP BY as well, because the SELECT uses it in a total.',
      sql: `SELECT c.customer_name,
       SUM(i.kilowatts) AS total_kw
FROM   installs i
JOIN   customers c ON c.customer_id = i.customer_id
GROUP BY c.customer_name, i.kilowatts;`,
    },
    {
      id: 'd',
      text: 'Nothing. Grouping by the column you want to show gives one row per customer.',
    },
  ],
  explanation:
    'GROUP BY decides what one output row means. Here that is one row per name, not one row per customer. When two customers share a name, their installs are added together and one customer seems to be missing. Grouping by customer_id, with the name alongside it for display, gives each customer their own row.',
  fixedQuery: `SELECT c.customer_name,
       SUM(i.kilowatts) AS total_kw
FROM   installs i
JOIN   customers c ON c.customer_id = i.customer_id
GROUP BY c.customer_id, c.customer_name;`,
  whyAi:
    'Models tend to group by exactly the columns shown in the SELECT. The request asks to show the name, so the name becomes the group, even though only the id tells customers apart.',
  setup: `CREATE TABLE customers (customer_id INTEGER, customer_name TEXT);
INSERT INTO customers VALUES
  (1, 'Hill Farm'),
  (2, 'Station House'),
  (3, 'Hill Farm'),
  (4, 'Mill Cottage');
CREATE TABLE installs (install_id INTEGER, customer_id INTEGER, kilowatts INTEGER);
INSERT INTO installs VALUES
  (1, 1, 8),
  (2, 1, 5),
  (3, 2, 4),
  (4, 3, 10),
  (5, 2, 4);`,
  expected: {
    rows: [
      ['Hill Farm', 13],
      ['Station House', 8],
      ['Hill Farm', 10],
    ],
  },
}

export default puzzle
