import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 62,
  publishDate: '2027-03-03',
  difficulty: 'medium',
  bugType: 'between_with_timestamps',
  status: 'draft',
  title: 'Campsite arrivals over a weekend',
  prompt:
    "A campsite wants the number of arrivals on each day from Friday 26 to Sunday 28 February 2027, one row per day, to plan reception shifts. Groups can arrive at any hour, day or night, and some came on each of the three days. arrived_at is stored as text with a date and a time to the second, such as '2027-02-26 16:40:12'. The AI wrote this query.",
  tables: [
    { name: 'arrivals', columns: ['arrival_id', 'pitch', 'arrived_at'] },
  ],
  aiQuery: `SELECT SUBSTR(arrived_at, 1, 10) AS arrival_day,
       COUNT(*) AS arrivals
FROM   arrivals
WHERE  arrived_at BETWEEN '2027-02-26 00:00' AND '2027-02-28 23:59'
GROUP BY SUBSTR(arrived_at, 1, 10);`,
  options: [
    {
      id: 'a',
      text: 'GROUP BY should use arrived_at itself, or arrivals at different times get merged.',
      sql: `SELECT SUBSTR(arrived_at, 1, 10) AS arrival_day, COUNT(*) AS arrivals FROM arrivals
WHERE arrived_at BETWEEN '2027-02-26 00:00' AND '2027-02-28 23:59'
GROUP BY arrived_at;`,
    },
    {
      id: 'b',
      text: 'The end is the start of 23:59, so arrivals later in that minute are left out.',
      correct: true,
    },
    {
      id: 'c',
      text: "The start should be '2027-02-26 00:01', since 00:00 still belongs to Thursday.",
      sql: `SELECT SUBSTR(arrived_at, 1, 10) AS arrival_day, COUNT(*) AS arrivals FROM arrivals
WHERE arrived_at BETWEEN '2027-02-26 00:01' AND '2027-02-28 23:59'
GROUP BY SUBSTR(arrived_at, 1, 10);`,
    },
    {
      id: 'd',
      text: 'Nothing. The range runs from the start of Friday to the last minute of Sunday.',
    },
  ],
  explanation:
    "arrived_at has seconds, but the end of the range does not. '2027-02-28 23:59' marks the very start of the last minute. A value such as '2027-02-28 23:59:30' sorts after it, so that arrival is missing from Sunday's count. A real timestamp column behaves almost the same way, because 23:59 is read as 23:59:00. Using arrived_at < '2027-03-01 00:00' as the end takes in the whole of Sunday.",
  fixedQuery: `SELECT SUBSTR(arrived_at, 1, 10) AS arrival_day,
       COUNT(*) AS arrivals
FROM   arrivals
WHERE  arrived_at >= '2027-02-26 00:00'
  AND  arrived_at <  '2027-03-01 00:00'
GROUP BY SUBSTR(arrived_at, 1, 10);`,
  whyAi:
    'Models know that a bare end date misses most of the last day, and often patch it by adding 23:59. That looks like the end of the day, and the seconds that come after it are easy to forget.',
  setup: `CREATE TABLE arrivals (arrival_id INTEGER, pitch TEXT, arrived_at TEXT);
INSERT INTO arrivals VALUES
  (1, 'P4', '2027-02-25 18:05:10'),
  (2, 'P1', '2027-02-26 15:10:42'),
  (3, 'P7', '2027-02-26 16:40:12'),
  (4, 'P2', '2027-02-26 20:25:33'),
  (5, 'P9', '2027-02-27 10:30:05'),
  (6, 'P3', '2027-02-27 14:55:27'),
  (7, 'P5', '2027-02-28 09:20:18'),
  (8, 'P6', '2027-02-28 11:15:50'),
  (9, 'P8', '2027-02-28 13:45:09'),
  (10, 'P1', '2027-02-28 23:59:41'),
  (11, 'P2', '2027-03-01 12:10:36');`,
  expected: {
    rows: [
      ['2027-02-26', 3],
      ['2027-02-27', 2],
      ['2027-02-28', 4],
    ],
  },
}

export default puzzle
