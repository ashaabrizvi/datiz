import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 50,
  publishDate: '2027-02-19',
  difficulty: 'medium',
  bugType: 'average_of_averages',
  status: 'draft',
  title: 'Recording studio earnings per hour',
  prompt:
    'The recording studio wants its earnings per booked hour for January 2027: all session fees that month divided across all the hours booked that month, rounded to 2 decimals. The AI wrote this query.',
  tables: [{ name: 'sessions', columns: ['session_id', 'room', 'session_date', 'hours', 'fee'] }],
  aiQuery: `SELECT ROUND(AVG(fee * 1.0 / hours), 2) AS earnings_per_hour
FROM   sessions
WHERE  session_date >= '2027-01-01'
  AND  session_date <  '2027-02-01';`,
  options: [
    {
      id: 'a',
      text: 'Nothing. Averaging the hourly rate of each session gives the earnings per hour.',
    },
    {
      id: 'b',
      text: 'Each session rate gets one vote, so short bookings weigh as much as long ones.',
      correct: true,
    },
    {
      id: 'c',
      text: 'Hours vary by session, so it should be SUM(fee) / COUNT(*) to even them out.',
      sql: `SELECT ROUND(SUM(fee) * 1.0 / COUNT(*), 2) AS earnings_per_hour FROM sessions
WHERE session_date >= '2027-01-01' AND session_date < '2027-02-01';`,
    },
    {
      id: 'd',
      text: 'It should average fee and hours per room first, then divide one by the other.',
      sql: `WITH per_room AS (
  SELECT room, AVG(fee) * 1.0 / AVG(hours) AS rate FROM sessions
  WHERE session_date >= '2027-01-01' AND session_date < '2027-02-01'
  GROUP BY room
)
SELECT ROUND(AVG(rate), 2) AS earnings_per_hour FROM per_room;`,
    },
  ],
  explanation:
    "fee / hours is each session's own average per hour, and AVG then gives every session one equal vote. A short, pricey session pulls the result as hard as a long session that filled the studio for a whole day. Earnings per booked hour is total fees over total hours, which is SUM(fee) * 1.0 / SUM(hours).",
  fixedQuery: `SELECT ROUND(SUM(fee) * 1.0 / SUM(hours), 2) AS earnings_per_hour
FROM   sessions
WHERE  session_date >= '2027-01-01'
  AND  session_date <  '2027-02-01';`,
  whyAi:
    'The words "per hour" suggest dividing fee by hours, and "earnings per hour" sounds like an average, so models divide on each row and then wrap it in AVG. Each step looks right on its own; the weighting problem only shows when sessions differ in length.',
  setup: `CREATE TABLE sessions (session_id INTEGER, room TEXT, session_date TEXT, hours INTEGER, fee INTEGER);
INSERT INTO sessions VALUES
  (1, 'A', '2027-01-04', 1, 90),
  (2, 'A', '2027-01-06', 8, 480),
  (3, 'B', '2027-01-09', 2, 140),
  (4, 'B', '2027-01-15', 10, 500),
  (5, 'A', '2027-01-22', 1, 100),
  (6, 'B', '2026-12-30', 4, 400);`,
  expected: { rows: [[59.55]] },
}

export default puzzle
