import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 9,
  publishDate: '2027-01-09',
  difficulty: 'easy',
  bugType: 'date_boundary_off_by_one',
  status: 'draft',
  title: 'November class revenue',
  prompt:
    'The yoga studio wants total revenue from class bookings made in November 2026. booked_at stores the date and time of each booking. The AI wrote this query.',
  tables: [{ name: 'bookings', columns: ['booking_id', 'member_id', 'booked_at', 'price'] }],
  aiQuery: `SELECT SUM(price) AS revenue
FROM   bookings
WHERE  booked_at BETWEEN '2026-11-01' AND '2026-11-30';`,
  options: [
    {
      id: 'a',
      text: "BETWEEN leaves out the first day, so the start should be '2026-10-31'.",
      sql: `SELECT SUM(price) AS revenue FROM bookings
WHERE booked_at BETWEEN '2026-10-31' AND '2026-11-30';`,
    },
    {
      id: 'b',
      text: "The end bound '2026-11-30' means 00:00 that day, so later 30 Nov bookings are lost.",
      correct: true,
    },
    {
      id: 'c',
      text: 'SUM(price) should be SUM(DISTINCT price), so repeat bookings count once.',
      sql: `SELECT SUM(DISTINCT price) AS revenue FROM bookings
WHERE booked_at BETWEEN '2026-11-01' AND '2026-11-30';`,
    },
    {
      id: 'd',
      text: 'Nothing. BETWEEN includes both ends, so all of November is counted.',
    },
  ],
  explanation:
    "booked_at holds a date and a time. The end value '2026-11-30' means the very start of 30 Nov, so any booking later that day falls outside the range. Using booked_at >= '2026-11-01' AND booked_at < '2026-12-01' covers the whole month.",
  fixedQuery: `SELECT SUM(price) AS revenue
FROM   bookings
WHERE  booked_at >= '2026-11-01'
  AND  booked_at <  '2026-12-01';`,
  whyAi:
    'Models map "in November" to BETWEEN the first and last day because it reads naturally. They do not always check whether the column is a date or a timestamp, and the difference only shows on the last day.',
  setup: `CREATE TABLE bookings (booking_id INTEGER, member_id INTEGER, booked_at TEXT, price INTEGER);
INSERT INTO bookings VALUES
  (1, 7, '2026-11-01 07:00:00', 20),
  (2, 8, '2026-11-12 18:30:00', 25),
  (3, 9, '2026-11-20 09:15:00', 20),
  (4, 7, '2026-11-30 19:00:00', 30),
  (5, 10, '2026-10-31 18:00:00', 15),
  (6, 8, '2026-12-01 00:00:00', 25);`,
  expected: {
    rows: [[95]],
  },
}

export default puzzle
