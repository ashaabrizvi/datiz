import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 64,
  publishDate: '2027-03-05',
  difficulty: 'medium',
  bugType: 'round_before_sum',
  status: 'draft',
  title: 'Driver hours on water deliveries',
  prompt:
    "A water delivery firm logs how many minutes a driver spends at each stop. It wants each driver's total time at stops in January 2027, in hours, with that total rounded to the nearest whole hour. minutes is a whole number. The AI wrote this query.",
  tables: [
    { name: 'stops', columns: ['stop_id', 'driver', 'stop_date', 'minutes'] },
  ],
  aiQuery: `SELECT driver,
       SUM(ROUND(minutes / 60.0, 0)) AS hours
FROM   stops
WHERE  stop_date >= '2027-01-01'
  AND  stop_date <  '2027-02-01'
GROUP BY driver;`,
  options: [
    {
      id: 'a',
      text: 'It should divide by 60, not 60.0, because minutes is a whole number.',
      sql: `SELECT driver, SUM(ROUND(minutes / 60, 0)) AS hours FROM stops
WHERE stop_date >= '2027-01-01' AND stop_date < '2027-02-01'
GROUP BY driver;`,
    },
    {
      id: 'b',
      text: 'GROUP BY should also list stop_id, so that every stop is added only once.',
      sql: `SELECT driver, SUM(ROUND(minutes / 60.0, 0)) AS hours FROM stops
WHERE stop_date >= '2027-01-01' AND stop_date < '2027-02-01'
GROUP BY driver, stop_id;`,
    },
    {
      id: 'c',
      text: 'Nothing. Minutes become hours, and the result is in whole hours as asked.',
    },
    {
      id: 'd',
      text: 'ROUND runs on every single stop, so a short stop can add zero hours.',
      correct: true,
    },
  ],
  explanation:
    'ROUND sits inside SUM, so each stop is turned into whole hours before the stops are added. Any stop shorter than 30 minutes becomes 0 and disappears, while a stop of 42 minutes becomes a full hour. Over a month of stops the total can be far from the real time. Adding the minutes first and rounding once, ROUND(SUM(minutes) / 60.0, 0), gives the right hours.',
  fixedQuery: `SELECT driver,
       ROUND(SUM(minutes) / 60.0, 0) AS hours
FROM   stops
WHERE  stop_date >= '2027-01-01'
  AND  stop_date <  '2027-02-01'
GROUP BY driver;`,
  whyAi:
    'Models often build the column first, here "minutes as whole hours", and then wrap it in SUM. Each step looks sensible by itself, and the order of rounding and adding is easy to miss because both versions return whole numbers.',
  setup: `CREATE TABLE stops (stop_id INTEGER, driver TEXT, stop_date TEXT, minutes INTEGER);
INSERT INTO stops VALUES
  (1, 'Bea', '2027-01-04', 25),
  (2, 'Bea', '2027-01-04', 20),
  (3, 'Bea', '2027-01-11', 28),
  (4, 'Bea', '2027-01-18', 22),
  (5, 'Bea', '2027-01-25', 80),
  (6, 'Omar', '2027-01-05', 40),
  (7, 'Omar', '2027-01-12', 35),
  (8, 'Omar', '2027-01-19', 45),
  (9, 'Omar', '2027-01-31', 50),
  (10, 'Omar', '2027-02-02', 55),
  (11, 'Bea', '2026-12-30', 60);`,
  expected: {
    rows: [
      ['Bea', 3],
      ['Omar', 3],
    ],
  },
}

export default puzzle
