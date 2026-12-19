import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 3,
  publishDate: '2027-01-03',
  difficulty: 'medium',
  bugType: 'left_join_made_inner',
  status: 'draft',
  title: 'December sessions per tutor',
  prompt:
    'The tutoring service wants every tutor with their number of sessions in December 2026, showing 0 for tutors who had none. The AI wrote this query.',
  tables: [
    { name: 'tutors', columns: ['tutor_id', 'tutor_name'] },
    { name: 'sessions', columns: ['session_id', 'tutor_id', 'session_date'] },
  ],
  aiQuery: `SELECT t.tutor_name,
       COUNT(s.session_id) AS sessions
FROM   tutors t
LEFT JOIN sessions s ON s.tutor_id = t.tutor_id
WHERE  s.session_date >= '2026-12-01'
  AND  s.session_date <  '2027-01-01'
GROUP BY t.tutor_id, t.tutor_name;`,
  options: [
    {
      id: 'a',
      text: 'The date filter sits in WHERE, which removes tutors with no December sessions.',
      correct: true,
    },
    {
      id: 'b',
      text: 'COUNT(s.session_id) should be COUNT(*), so tutors with no sessions still appear.',
      sql: `SELECT t.tutor_name, COUNT(*) AS sessions
FROM tutors t LEFT JOIN sessions s ON s.tutor_id = t.tutor_id
WHERE s.session_date >= '2026-12-01' AND s.session_date < '2027-01-01'
GROUP BY t.tutor_id, t.tutor_name;`,
    },
    {
      id: 'c',
      text: "The end bound should be '2026-12-31', or the last day of the year is lost.",
      sql: `SELECT t.tutor_name, COUNT(s.session_id) AS sessions
FROM tutors t LEFT JOIN sessions s ON s.tutor_id = t.tutor_id
WHERE s.session_date >= '2026-12-01' AND s.session_date < '2026-12-31'
GROUP BY t.tutor_id, t.tutor_name;`,
    },
    {
      id: 'd',
      text: 'Nothing. A LEFT JOIN already keeps tutors who have no sessions.',
    },
  ],
  explanation:
    'WHERE runs after the join. A tutor with no sessions at all gets NULL session columns, and a tutor whose sessions all fall outside December keeps only non-December dates. Both fail the date test, so those tutors are dropped and the LEFT JOIN acts like an INNER JOIN. Moving the date conditions into the ON clause keeps every tutor and still counts only December sessions.',
  fixedQuery: `SELECT t.tutor_name,
       COUNT(s.session_id) AS sessions
FROM   tutors t
LEFT JOIN sessions s
       ON  s.tutor_id = t.tutor_id
      AND  s.session_date >= '2026-12-01'
      AND  s.session_date <  '2027-01-01'
GROUP BY t.tutor_id, t.tutor_name;`,
  whyAi:
    'Models build the join first and then add filters in WHERE, because that is where filters usually go. They rarely check how a WHERE condition on the right table interacts with the NULL rows the LEFT JOIN creates.',
  setup: `CREATE TABLE tutors (tutor_id INTEGER, tutor_name TEXT);
INSERT INTO tutors VALUES
  (1, 'Mira'),
  (2, 'Jonah'),
  (3, 'Priya'),
  (4, 'Tomas');
CREATE TABLE sessions (session_id INTEGER, tutor_id INTEGER, session_date TEXT);
INSERT INTO sessions VALUES
  (10, 1, '2026-12-03'),
  (11, 1, '2026-12-31'),
  (12, 2, '2026-11-28'),
  (13, 2, '2026-12-10'),
  (14, 3, '2026-11-15'),
  (15, 1, '2026-11-02'),
  (16, 2, '2027-01-04');`,
  expected: {
    rows: [
      ['Mira', 2],
      ['Jonah', 1],
      ['Priya', 0],
      ['Tomas', 0],
    ],
  },
}

export default puzzle
