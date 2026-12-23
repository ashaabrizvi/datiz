import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 78,
  publishDate: '2027-03-19',
  difficulty: 'easy',
  bugType: 'where_vs_having',
  status: 'draft',
  title: 'Late night karaoke rooms',
  prompt:
    'A karaoke bar wants every room that has had 3 or more bookings starting at 22:00 or later, with the number of those late bookings. start_hour is a whole number from 17 to 23, since the bar opens at 17:00 and closes at midnight. The AI wrote this query.',
  tables: [
    { name: 'room_bookings', columns: ['booking_id', 'room', 'booked_on', 'start_hour'] },
  ],
  aiQuery: `SELECT room,
       COUNT(*) AS late_bookings
FROM   room_bookings
GROUP BY room
HAVING COUNT(*) >= 3
   AND MAX(start_hour) >= 22;`,
  options: [
    {
      id: 'a',
      text: 'MAX(start_hour) should be MIN(start_hour), so that only late bookings count.',
      sql: `SELECT room, COUNT(*) AS late_bookings FROM room_bookings
GROUP BY room HAVING COUNT(*) >= 3 AND MIN(start_hour) >= 22;`,
    },
    {
      id: 'b',
      text: 'The 22:00 check is made on each room, so its early bookings are counted too.',
      correct: true,
    },
    {
      id: 'c',
      text: 'GROUP BY should include start_hour, so that late hours are counted apart.',
      sql: `SELECT room, COUNT(*) AS late_bookings FROM room_bookings
GROUP BY room, start_hour HAVING COUNT(*) >= 3 AND MAX(start_hour) >= 22;`,
    },
    {
      id: 'd',
      text: 'Nothing. HAVING keeps only the late bookings, then checks for 3 or more.',
    },
  ],
  explanation:
    'HAVING tests whole groups after the rows have been counted. MAX(start_hour) >= 22 only asks whether a room had at least one late booking, and COUNT(*) still counts all of its bookings, early ones included. The late start is a rule about single bookings, so it belongs in WHERE, before the grouping. The 3 or more rule is about the group and stays in HAVING.',
  fixedQuery: `SELECT room,
       COUNT(*) AS late_bookings
FROM   room_bookings
WHERE  start_hour >= 22
GROUP BY room
HAVING COUNT(*) >= 3;`,
  whyAi:
    'The request puts both rules in one sentence, so models put both in one clause. HAVING does not accept a bare start_hour here, and wrapping it in MAX makes the query run, which is easily taken as a sign that it is right.',
  setup: `CREATE TABLE room_bookings (booking_id INTEGER, room TEXT, booked_on TEXT, start_hour INTEGER);
INSERT INTO room_bookings VALUES
  (1, 'Neon', '2027-01-08', 18),
  (2, 'Neon', '2027-01-08', 22),
  (3, 'Neon', '2027-01-09', 23),
  (4, 'Velvet', '2027-01-08', 19),
  (5, 'Velvet', '2027-01-08', 22),
  (6, 'Velvet', '2027-01-15', 22),
  (7, 'Velvet', '2027-01-16', 23),
  (8, 'Disco', '2027-01-09', 18),
  (9, 'Disco', '2027-01-10', 19),
  (10, 'Disco', '2027-01-16', 20),
  (11, 'Echo', '2027-01-09', 22),
  (12, 'Echo', '2027-01-15', 23),
  (13, 'Echo', '2027-01-16', 22);`,
  expected: {
    rows: [['Velvet', 3], ['Echo', 3]],
  },
}

export default puzzle
