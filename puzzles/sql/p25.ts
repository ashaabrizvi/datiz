import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 25,
  publishDate: '2027-01-25',
  difficulty: 'medium',
  bugType: 'not_in_with_nulls',
  status: 'draft',
  title: 'Students who never booked',
  prompt:
    'The tutoring service wants a list of students who have never booked a session, to send them a welcome offer. Trial bookings have no student_id yet. The AI wrote this query.',
  tables: [
    { name: 'students', columns: ['student_id', 'name'] },
    { name: 'bookings', columns: ['booking_id', 'student_id', 'booked_on'] },
  ],
  aiQuery: `SELECT student_id,
       name
FROM   students
WHERE  student_id NOT IN (SELECT student_id FROM bookings);`,
  options: [
    {
      id: 'a',
      text: 'The subquery should skip rows with no booked_on date, as those are not real bookings.',
      sql: `SELECT student_id, name FROM students
WHERE student_id NOT IN (SELECT student_id FROM bookings WHERE booked_on IS NOT NULL);`,
    },
    {
      id: 'b',
      text: 'A NULL student_id in bookings makes NOT IN return no rows at all.',
      correct: true,
    },
    {
      id: 'c',
      text: 'The subquery needs DISTINCT, or repeat bookings confuse the check.',
      sql: `SELECT student_id, name FROM students
WHERE student_id NOT IN (SELECT DISTINCT student_id FROM bookings);`,
    },
    {
      id: 'd',
      text: 'Nothing. NOT IN is the standard way to find rows with no match.',
    },
  ],
  explanation:
    'x NOT IN (list) means x differs from every value in the list. When the list holds a NULL, x <> NULL is unknown, so the condition is never true for any student and no one is returned. NOT EXISTS, or filtering NULLs out of the subquery, gives the right list.',
  fixedQuery: `SELECT s.student_id,
       s.name
FROM   students s
WHERE  NOT EXISTS (
  SELECT 1 FROM bookings b WHERE b.student_id = s.student_id
);`,
  whyAi:
    'NOT IN with a subquery is the most direct translation of "never booked", and most training examples use columns without NULLs. The model does not check whether the subquery column can be NULL.',
  setup: `CREATE TABLE students (student_id INTEGER, name TEXT);
INSERT INTO students VALUES
  (1, 'Mira'),
  (2, 'Tomas'),
  (3, 'Lena'),
  (4, 'Omar'),
  (5, 'Priya'),
  (6, 'Jun');
CREATE TABLE bookings (booking_id INTEGER, student_id INTEGER, booked_on TEXT);
INSERT INTO bookings VALUES
  (1, 1, '2026-11-02'),
  (2, 3, '2026-11-03'),
  (3, NULL, '2026-11-04'),
  (4, 1, '2026-11-09'),
  (5, 6, '2026-11-10'),
  (6, NULL, '2026-11-12');`,
  expected: {
    rows: [
      [2, 'Tomas'],
      [4, 'Omar'],
      [5, 'Priya'],
    ],
  },
}

export default puzzle
