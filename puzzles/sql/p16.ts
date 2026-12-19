import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 16,
  publishDate: '2027-01-16',
  difficulty: 'easy',
  bugType: 'count_star_vs_distinct',
  status: 'draft',
  title: 'Students per tutor',
  prompt:
    'A tutoring service wants to know how many different students each tutor taught in November. The AI wrote this query.',
  tables: [{ name: 'sessions', columns: ['session_id', 'tutor_id', 'student_id', 'session_date'] }],
  aiQuery: `SELECT tutor_id,
       COUNT(*) AS students
FROM   sessions
GROUP BY tutor_id;`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be COUNT(student_id), so empty rows are skipped.',
      sql: `SELECT tutor_id, COUNT(student_id) AS students FROM sessions GROUP BY tutor_id;`,
    },
    {
      id: 'b',
      text: 'COUNT(*) counts sessions, so a student seen every week counts many times.',
      correct: true,
    },
    {
      id: 'c',
      text: 'It should group by student_id, so each student is counted once.',
      sql: `SELECT student_id, COUNT(*) AS students FROM sessions GROUP BY student_id;`,
    },
    {
      id: 'd',
      text: 'Nothing. One row per tutor with a count is what was asked.',
    },
  ],
  explanation:
    'COUNT(*) counts rows, and each row is a session. A student who came three times is counted three times. COUNT(DISTINCT student_id) counts each student once per tutor.',
  fixedQuery: `SELECT tutor_id,
       COUNT(DISTINCT student_id) AS students
FROM   sessions
GROUP BY tutor_id;`,
  whyAi:
    'COUNT(*) is the default way models write "how many". The word "different" in the request is easy to skip when the table looks like one row per student.',
  setup: `CREATE TABLE sessions (session_id INTEGER, tutor_id TEXT, student_id INTEGER, session_date TEXT);
INSERT INTO sessions VALUES
  (1, 'T1', 100, '2026-11-02'),
  (2, 'T1', 100, '2026-11-09'),
  (3, 'T1', 101, '2026-11-10'),
  (4, 'T2', 102, '2026-11-03'),
  (5, 'T2', 103, '2026-11-04'),
  (6, 'T2', 104, '2026-11-05'),
  (7, 'T3', 105, '2026-11-06'),
  (8, 'T3', 105, '2026-11-13'),
  (9, 'T3', 105, '2026-11-20');`,
  expected: {
    rows: [
      ['T1', 2],
      ['T2', 3],
      ['T3', 1],
    ],
  },
}

export default puzzle
