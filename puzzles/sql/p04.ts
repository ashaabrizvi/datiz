import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 4,
  publishDate: '2027-01-04',
  difficulty: 'easy',
  bugType: 'integer_division',
  status: 'draft',
  title: 'Late returns by station',
  prompt:
    'The bike rental team wants the percentage of rentals returned late at each station, rounded to one decimal place. is_late is 1 for a late return and 0 otherwise. The AI wrote this query.',
  tables: [{ name: 'rentals', columns: ['rental_id', 'station', 'bike_id', 'is_late'] }],
  aiQuery: `SELECT station,
       ROUND(100 * SUM(is_late) / COUNT(*), 1) AS late_pct
FROM   rentals
GROUP BY station;`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be COUNT(is_late), so only flagged rentals form the base.',
      sql: `SELECT station, ROUND(100 * SUM(is_late) / COUNT(is_late), 1) AS late_pct
FROM rentals GROUP BY station;`,
    },
    {
      id: 'b',
      text: 'ROUND should keep two decimal places, or small stations lose detail.',
      sql: `SELECT station, ROUND(100 * SUM(is_late) / COUNT(*), 2) AS late_pct
FROM rentals GROUP BY station;`,
    },
    {
      id: 'c',
      text: 'GROUP BY should also list is_late, so late rentals are kept apart.',
      sql: `SELECT station, ROUND(100 * SUM(is_late) / COUNT(*), 1) AS late_pct
FROM rentals GROUP BY station, is_late;`,
    },
    {
      id: 'd',
      text: 'Integer division drops the fraction before ROUND ever runs.',
      correct: true,
    },
  ],
  explanation:
    '100 * SUM(is_late) and COUNT(*) are both integers, so the division throws away the remainder before ROUND ever sees it. One late rental out of three gives 33 instead of 33.3. Multiplying by 100.0 makes the division happen in decimals.',
  fixedQuery: `SELECT station,
       ROUND(100.0 * SUM(is_late) / COUNT(*), 1) AS late_pct
FROM   rentals
GROUP BY station;`,
  whyAi:
    'Models write the formula the way a person would on paper, where division always keeps the fraction. The ROUND call makes it look like decimals were handled, so the integer step is easy to miss.',
  setup: `CREATE TABLE rentals (rental_id INTEGER, station TEXT, bike_id INTEGER, is_late INTEGER);
INSERT INTO rentals VALUES
  (1, 'Harbor', 11, 1),
  (2, 'Harbor', 12, 0),
  (3, 'Harbor', 13, 0),
  (4, 'Hill', 21, 1),
  (5, 'Hill', 22, 1),
  (6, 'Hill', 23, 0),
  (7, 'Park', 31, 0),
  (8, 'Park', 32, 1),
  (9, 'Park', 33, 0),
  (10, 'Park', 34, 0),
  (11, 'Park', 35, 0),
  (12, 'Park', 36, 0);`,
  expected: {
    rows: [
      ['Harbor', 33.3],
      ['Hill', 66.7],
      ['Park', 16.7],
    ],
  },
}

export default puzzle
