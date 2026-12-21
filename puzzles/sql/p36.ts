import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 36,
  publishDate: '2027-02-06',
  difficulty: 'medium',
  bugType: 'between_with_timestamps',
  status: 'draft',
  title: 'Bookings made in one December week',
  prompt:
    "The hotel wants the number of bookings made from 7 to 13 December 2026, both days included, for each room type. booked_at holds the date and time each booking was made, such as '2026-12-09 14:20:00'. The AI wrote this query.",
  tables: [{ name: 'bookings', columns: ['booking_id', 'room_type', 'booked_at', 'nights'] }],
  aiQuery: `SELECT room_type,
       COUNT(*) AS bookings
FROM   bookings
WHERE  booked_at BETWEEN '2026-12-07 00:00:00' AND '2026-12-14 00:00:00'
GROUP BY room_type;`,
  options: [
    {
      id: 'a',
      text: "The start should be '2026-12-06 23:59:59', since BETWEEN leaves out its end values.",
      sql: `SELECT room_type, COUNT(*) AS bookings FROM bookings
WHERE booked_at BETWEEN '2026-12-06 23:59:59' AND '2026-12-14 00:00:00'
GROUP BY room_type;`,
    },
    {
      id: 'b',
      text: 'COUNT(*) should be COUNT(DISTINCT booking_id), as one booking can cover many nights.',
      sql: `SELECT room_type, COUNT(DISTINCT booking_id) AS bookings FROM bookings
WHERE booked_at BETWEEN '2026-12-07 00:00:00' AND '2026-12-14 00:00:00'
GROUP BY room_type;`,
    },
    {
      id: 'c',
      text: 'BETWEEN keeps its end value, so a booking at 00:00 on 14 December is counted.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. Ending at midnight on the 14th takes in all of 13 December.',
    },
  ],
  explanation:
    "BETWEEN includes both end values. Ending the range at '2026-12-14 00:00:00' does take in the whole of 13 December, but it also takes in any booking made at exactly midnight on 14 December, which is outside the week. Using booked_at >= '2026-12-07' AND booked_at < '2026-12-14' keeps all of 13 December and nothing from the 14th.",
  fixedQuery: `SELECT room_type,
       COUNT(*) AS bookings
FROM   bookings
WHERE  booked_at >= '2026-12-07'
  AND  booked_at <  '2026-12-14'
GROUP BY room_type;`,
  whyAi:
    'Models know that BETWEEN with a bare last date loses most of that day, so they push the end to midnight on the next day. BETWEEN is inclusive, so that new end value is still inside the range, and the mistake only shows for rows stamped at exactly midnight.',
  setup: `CREATE TABLE bookings (booking_id INTEGER, room_type TEXT, booked_at TEXT, nights INTEGER);
INSERT INTO bookings VALUES
  (1, 'Double', '2026-12-06 22:10:00', 2),
  (2, 'Double', '2026-12-07 00:00:00', 1),
  (3, 'Single', '2026-12-09 14:20:00', 3),
  (4, 'Double', '2026-12-13 00:00:00', 2),
  (5, 'Single', '2026-12-13 18:45:00', 1),
  (6, 'Suite', '2026-12-13 09:05:00', 4),
  (7, 'Single', '2026-12-14 00:00:00', 2);`,
  expected: {
    rows: [
      ['Double', 2],
      ['Single', 2],
      ['Suite', 1],
    ],
  },
}

export default puzzle
