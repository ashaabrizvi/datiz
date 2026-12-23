import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 76,
  publishDate: '2027-03-17',
  difficulty: 'easy',
  bugType: 'integer_division',
  status: 'draft',
  title: 'Hall hours by group',
  prompt:
    'A village hall wants the total hours booked by each group, as a decimal rounded to 2 places, so 90 minutes is 1.5 hours. minutes is the length of each booking, stored as a whole number. The AI wrote this query.',
  tables: [
    { name: 'hall_bookings', columns: ['booking_id', 'group_name', 'booked_on', 'minutes'] },
  ],
  aiQuery: `SELECT group_name,
       ROUND(SUM(minutes / 60), 2) AS hours_booked
FROM   hall_bookings
GROUP BY group_name;`,
  options: [
    {
      id: 'a',
      text: 'minutes / 60 drops the part hour of every booking before it is added up.',
      correct: true,
    },
    {
      id: 'b',
      text: 'The division should come last, as SUM(minutes) / 60, to keep the part hours.',
      sql: `SELECT group_name, ROUND(SUM(minutes) / 60, 2) AS hours_booked FROM hall_bookings GROUP BY group_name;`,
    },
    {
      id: 'c',
      text: 'ROUND should go inside the SUM, so each booking keeps its own two decimals.',
      sql: `SELECT group_name, SUM(ROUND(minutes / 60, 2)) AS hours_booked FROM hall_bookings GROUP BY group_name;`,
    },
    {
      id: 'd',
      text: 'Nothing. ROUND(..., 2) keeps two decimals, so half hours show up as .5.',
    },
  ],
  explanation:
    'minutes and 60 are both whole numbers, so SQL gives a whole number back. A 90 minute booking counts as 1 hour and a 45 minute booking counts as 0, and ROUND cannot bring back what is already gone. Moving the division outside the SUM still divides two whole numbers. Dividing by 60.0 keeps the decimals.',
  fixedQuery: `SELECT group_name,
       ROUND(SUM(minutes / 60.0), 2) AS hours_booked
FROM   hall_bookings
GROUP BY group_name;`,
  whyAi:
    'Dividing minutes by 60 is such a familiar step that models write it without thinking about the column type. A plain unit conversion does not look like the kind of division that can go wrong.',
  setup: `CREATE TABLE hall_bookings (booking_id INTEGER, group_name TEXT, booked_on TEXT, minutes INTEGER);
INSERT INTO hall_bookings VALUES
  (1, 'Choir', '2027-01-05', 90),
  (2, 'Choir', '2027-01-12', 90),
  (3, 'Choir', '2027-01-19', 75),
  (4, 'Quilters', '2027-01-07', 45),
  (5, 'Quilters', '2027-01-14', 60),
  (6, 'Drama club', '2027-01-09', 120);`,
  expected: {
    rows: [['Choir', 4.25], ['Quilters', 1.75], ['Drama club', 2]],
  },
}

export default puzzle
