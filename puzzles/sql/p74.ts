import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 74,
  publishDate: '2027-03-15',
  difficulty: 'medium',
  bugType: 'date_boundary_off_by_one',
  status: 'draft',
  title: 'Barn dates for a June wedding',
  prompt:
    'A wedding venue has one barn. Every hire runs from noon on start_date until 10:00 on end_date, and both columns are plain dates. A couple wants a hire with start_date 12 June 2027 and end_date 14 June 2027. The venue wants the booking_id of every existing booking that would clash with it. The AI wrote this query.',
  tables: [{ name: 'barn_bookings', columns: ['booking_id', 'start_date', 'end_date'] }],
  aiQuery: `SELECT booking_id
FROM   barn_bookings
WHERE  start_date <= '2027-06-14'
  AND  end_date   >= '2027-06-12';`,
  options: [
    {
      id: 'a',
      text: 'The dates are swapped: start_date goes with the 12th and end_date with the 14th.',
      sql: `SELECT booking_id FROM barn_bookings
WHERE start_date >= '2027-06-12' AND end_date <= '2027-06-14';`,
    },
    {
      id: 'b',
      text: 'A booking that starts before the 12th and ends after the 14th is not picked up.',
      sql: `SELECT booking_id FROM barn_bookings
WHERE (start_date <= '2027-06-14' AND end_date >= '2027-06-12')
   OR (start_date < '2027-06-12' AND end_date > '2027-06-14');`,
    },
    {
      id: 'c',
      text: 'AND should be OR, since an overlap at either end is enough to cause a clash.',
      sql: `SELECT booking_id FROM barn_bookings
WHERE start_date <= '2027-06-14' OR end_date >= '2027-06-12';`,
    },
    {
      id: 'd',
      text: 'A booking that ends on the 12th or starts on the 14th is listed as a clash.',
      correct: true,
    },
  ],
  explanation:
    'A hire that ends on the 12th is out by 10:00, two hours before the couple arrive at noon. A hire that starts on the 14th begins at noon, after the couple have left. Neither one clashes, but <= and >= include both. With < and >, only bookings that share real time with the couple are listed.',
  fixedQuery: `SELECT booking_id
FROM   barn_bookings
WHERE  start_date < '2027-06-14'
  AND  end_date   > '2027-06-12';`,
  whyAi:
    'Models know the overlap pattern, start before their end and end after their start, but often add the equals signs to be safe. Whether a shared edge date is a clash depends on the changeover times, which are in the request and not in the columns.',
  setup: `CREATE TABLE barn_bookings (booking_id INTEGER, start_date TEXT, end_date TEXT);
INSERT INTO barn_bookings VALUES
  (1, '2027-06-05', '2027-06-07'),
  (2, '2027-06-10', '2027-06-12'),
  (3, '2027-06-11', '2027-06-13'),
  (4, '2027-06-12', '2027-06-13'),
  (5, '2027-06-13', '2027-06-15'),
  (6, '2027-06-09', '2027-06-16'),
  (7, '2027-06-14', '2027-06-16'),
  (8, '2027-06-19', '2027-06-21');`,
  expected: {
    rows: [[3], [4], [5], [6]],
  },
}

export default puzzle
