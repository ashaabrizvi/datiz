import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 58,
  publishDate: '2027-02-28',
  difficulty: 'medium',
  bugType: 'running_total_no_partition',
  status: 'draft',
  title: 'Waiting lists for language courses',
  prompt:
    'Each course at a language school has 10 seats. Seats go in the order people enrol, and enrolment_id goes up in that order. Anyone after the 10th enrolment on a course goes on its waiting list. The school wants the enrolment_id of every waitlisted enrolment. The AI wrote this query.',
  tables: [{ name: 'enrolments', columns: ['enrolment_id', 'course', 'enrolled_on'] }],
  aiQuery: `WITH numbered AS (
  SELECT enrolment_id,
         course,
         COUNT(*) OVER (ORDER BY enrolment_id) AS place
  FROM   enrolments
)
SELECT enrolment_id
FROM   numbered
WHERE  place > 10;`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be ROW_NUMBER(), since a running COUNT can repeat a place.',
      sql: `WITH numbered AS (
  SELECT enrolment_id, course,
         ROW_NUMBER() OVER (ORDER BY enrolment_id) AS place
  FROM enrolments
)
SELECT enrolment_id FROM numbered WHERE place > 10;`,
    },
    {
      id: 'b',
      text: 'The count runs across all courses at once; it needs PARTITION BY course.',
      correct: true,
    },
    {
      id: 'c',
      text: 'It should order by enrolled_on, since places depend on the enrolment date.',
      sql: `WITH numbered AS (
  SELECT enrolment_id, course,
         COUNT(*) OVER (ORDER BY enrolled_on) AS place
  FROM enrolments
)
SELECT enrolment_id FROM numbered WHERE place > 10;`,
    },
    {
      id: 'd',
      text: 'Nothing. A running count above 10 marks everyone after the last seat.',
    },
  ],
  explanation:
    'Without PARTITION BY, the window counts every enrolment in the school in one sequence. Once the school as a whole passes 10 enrolments, everyone after that is waitlisted, even on courses with free seats. PARTITION BY course restarts the count for each course, so only enrolments after the 10th on their own course are waitlisted.',
  fixedQuery: `WITH numbered AS (
  SELECT enrolment_id,
         course,
         COUNT(*) OVER (PARTITION BY course
                        ORDER BY enrolment_id) AS place
  FROM   enrolments
)
SELECT enrolment_id
FROM   numbered
WHERE  place > 10;`,
  whyAi:
    'Running count examples often use a single sequence, such as orders in a shop. Models copy that window and miss that seats are counted per course, so the count must restart for each one.',
  setup: `CREATE TABLE enrolments (enrolment_id INTEGER, course TEXT, enrolled_on TEXT);
INSERT INTO enrolments VALUES
  (1, 'Spanish', '2027-01-04'),
  (2, 'French', '2027-01-04'),
  (3, 'Spanish', '2027-01-05'),
  (4, 'Italian', '2027-01-05'),
  (5, 'French', '2027-01-06'),
  (6, 'Spanish', '2027-01-07'),
  (7, 'Spanish', '2027-01-08'),
  (8, 'French', '2027-01-08'),
  (9, 'Spanish', '2027-01-09'),
  (10, 'French', '2027-01-11'),
  (11, 'Italian', '2027-01-11'),
  (12, 'Spanish', '2027-01-12'),
  (13, 'French', '2027-01-12'),
  (14, 'Spanish', '2027-01-13'),
  (15, 'French', '2027-01-14'),
  (16, 'Spanish', '2027-01-15'),
  (17, 'French', '2027-01-15'),
  (18, 'Italian', '2027-01-16'),
  (19, 'Spanish', '2027-01-18'),
  (20, 'French', '2027-01-19'),
  (21, 'Spanish', '2027-01-20'),
  (22, 'French', '2027-01-21'),
  (23, 'Italian', '2027-01-22'),
  (24, 'French', '2027-01-25'),
  (25, 'Spanish', '2027-01-26'),
  (26, 'French', '2027-01-27'),
  (27, 'Spanish', '2027-01-28');`,
  expected: {
    rows: [[25], [26], [27]],
  },
}

export default puzzle
