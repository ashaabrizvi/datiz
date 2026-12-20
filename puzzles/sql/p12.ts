import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 12,
  publishDate: '2027-01-12',
  difficulty: 'medium',
  bugType: 'join_fanout_double_count',
  status: 'draft',
  title: 'Rental fees with add-ons',
  prompt:
    'A bike rental shop wants total rental fees per station, counting only rentals that included at least one extra such as a helmet or lock. The AI wrote this query.',
  tables: [
    { name: 'rentals', columns: ['rental_id', 'station', 'fee'] },
    { name: 'rental_extras', columns: ['rental_id', 'extra'] },
  ],
  aiQuery: `SELECT r.station,
       SUM(r.fee) AS total_fees
FROM   rentals r
JOIN   rental_extras e ON e.rental_id = r.rental_id
GROUP BY r.station;`,
  options: [
    {
      id: 'a',
      text: 'It needs a LEFT JOIN, so rentals without extras keep their fees.',
      sql: `SELECT r.station, SUM(r.fee) AS total_fees FROM rentals r
LEFT JOIN rental_extras e ON e.rental_id = r.rental_id
GROUP BY r.station;`,
    },
    {
      id: 'b',
      text: 'A rental with several extras matches several rows, so its fee is summed once per extra.',
      correct: true,
    },
    {
      id: 'c',
      text: 'Blank extras still match the join, so those rentals are counted by mistake.',
      sql: `SELECT r.station, SUM(r.fee) AS total_fees FROM rentals r
JOIN rental_extras e ON e.rental_id = r.rental_id
WHERE e.extra IS NOT NULL
GROUP BY r.station;`,
    },
    {
      id: 'd',
      text: 'It should group by r.rental_id as well, since fees belong to rentals.',
      sql: `SELECT r.station, SUM(r.fee) AS total_fees FROM rentals r
JOIN rental_extras e ON e.rental_id = r.rental_id
GROUP BY r.station, r.rental_id;`,
    },
  ],
  explanation:
    'The join returns one row per extra, not one row per rental. A rental with a helmet and a lock appears twice, so its fee is summed twice. Use EXISTS to keep rentals that have an extra without repeating them.',
  fixedQuery: `SELECT r.station,
       SUM(r.fee) AS total_fees
FROM   rentals r
WHERE  EXISTS (
         SELECT 1 FROM rental_extras e
         WHERE  e.rental_id = r.rental_id
       )
GROUP BY r.station;`,
  whyAi:
    'Models reach for a JOIN whenever two tables are mentioned. They rarely check whether the joined table has one row or many per key before summing.',
  setup: `CREATE TABLE rentals (rental_id INTEGER, station TEXT, fee INTEGER);
INSERT INTO rentals VALUES
  (1, 'North', 20),
  (2, 'North', 15),
  (3, 'North', 30),
  (4, 'South', 25),
  (5, 'South', 10),
  (6, 'South', 40),
  (7, 'North', 15);
CREATE TABLE rental_extras (rental_id INTEGER, extra TEXT);
INSERT INTO rental_extras VALUES
  (1, 'helmet'),
  (1, 'lock'),
  (2, 'helmet'),
  (4, 'basket'),
  (4, 'helmet'),
  (4, 'lock'),
  (6, 'lock'),
  (7, 'lock');`,
  expected: {
    rows: [
      ['North', 50],
      ['South', 65],
    ],
  },
}

export default puzzle
