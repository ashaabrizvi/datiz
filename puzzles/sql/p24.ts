import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 24,
  publishDate: '2027-01-24',
  difficulty: 'easy',
  bugType: 'where_vs_having',
  status: 'draft',
  title: 'Busiest gym trainers in November',
  prompt:
    'The gym wants every trainer whose November sessions drew more than 20 attendees in total, with that total. The AI wrote this query.',
  tables: [{ name: 'sessions', columns: ['session_id', 'trainer', 'session_date', 'attendance'] }],
  aiQuery: `SELECT trainer,
       SUM(attendance) AS total_attendance
FROM   sessions
WHERE  session_date >= '2026-11-01'
  AND  session_date <  '2026-12-01'
  AND  attendance > 20
GROUP BY trainer;`,
  options: [
    {
      id: 'a',
      text: 'SUM(attendance) should be COUNT(*), since the ask is about sessions.',
      sql: `SELECT trainer, COUNT(*) AS total_attendance FROM sessions
WHERE session_date >= '2026-11-01' AND session_date < '2026-12-01' AND attendance > 20
GROUP BY trainer;`,
    },
    {
      id: 'b',
      text: "The dates should use BETWEEN '2026-11-01' AND '2026-11-30' instead.",
      sql: `SELECT trainer, SUM(attendance) AS total_attendance FROM sessions
WHERE session_date BETWEEN '2026-11-01' AND '2026-11-30' AND attendance > 20
GROUP BY trainer;`,
    },
    {
      id: 'c',
      text: 'Nothing. WHERE removes quiet sessions before the totals are added.',
    },
    {
      id: 'd',
      text: 'attendance > 20 checks each session. The total belongs in HAVING.',
      correct: true,
    },
  ],
  explanation:
    'WHERE filters single rows before grouping, so attendance > 20 keeps only sessions that alone had more than 20 people. The request is about the total per trainer, which only exists after GROUP BY. The check must be HAVING SUM(attendance) > 20.',
  fixedQuery: `SELECT trainer,
       SUM(attendance) AS total_attendance
FROM   sessions
WHERE  session_date >= '2026-11-01'
  AND  session_date <  '2026-12-01'
GROUP BY trainer
HAVING SUM(attendance) > 20;`,
  whyAi:
    'Models tend to collect every condition from the request into one WHERE clause. "More than 20 attendees" reads like a row filter unless you notice the word "total".',
  setup: `CREATE TABLE sessions (session_id INTEGER, trainer TEXT, session_date TEXT, attendance INTEGER);
INSERT INTO sessions VALUES
  (1, 'Ana', '2026-11-03', 12),
  (2, 'Ana', '2026-11-10', 10),
  (3, 'Ana', '2026-11-17', 6),
  (4, 'Ben', '2026-11-04', 22),
  (5, 'Cy', '2026-10-28', 15),
  (6, 'Cy', '2026-11-05', 8),
  (7, 'Cy', '2026-11-12', 9),
  (8, 'Dee', '2026-11-06', 25),
  (9, 'Dee', '2026-11-20', 4),
  (10, 'Eli', '2026-11-07', 5),
  (11, 'Eli', '2026-11-14', 6),
  (12, 'Eli', '2026-11-21', 7);`,
  expected: {
    rows: [
      ['Ana', 28],
      ['Ben', 22],
      ['Dee', 29],
    ],
  },
}

export default puzzle
