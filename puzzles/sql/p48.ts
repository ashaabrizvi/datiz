import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 48,
  publishDate: '2027-02-18',
  difficulty: 'easy',
  bugType: 'where_vs_having',
  status: 'draft',
  title: 'Quiet swim classes in January',
  prompt:
    'The swimming pool wants every class whose average attendance per session in January 2027 was below 5, with that average rounded to one decimal, so it can review quiet classes. The AI wrote this query.',
  tables: [{ name: 'class_sessions', columns: ['session_id', 'class_name', 'session_date', 'attendance'] }],
  aiQuery: `SELECT class_name,
       ROUND(AVG(attendance), 1) AS avg_attendance
FROM   class_sessions
WHERE  session_date >= '2027-01-01'
  AND  session_date <  '2027-02-01'
  AND  attendance < 5
GROUP BY class_name;`,
  options: [
    {
      id: 'a',
      text: 'AVG should be SUM(attendance) / COUNT(*), because AVG skips sessions with no one.',
      sql: `SELECT class_name, ROUND(SUM(attendance) / COUNT(*), 1) AS avg_attendance
FROM class_sessions
WHERE session_date >= '2027-01-01' AND session_date < '2027-02-01' AND attendance < 5
GROUP BY class_name;`,
    },
    {
      id: 'b',
      text: 'attendance < 5 is checked on each session, not on the average of each class.',
      correct: true,
    },
    {
      id: 'c',
      text: 'GROUP BY needs session_date as well, so each session average gets tested.',
      sql: `SELECT class_name, ROUND(AVG(attendance), 1) AS avg_attendance
FROM class_sessions
WHERE session_date >= '2027-01-01' AND session_date < '2027-02-01' AND attendance < 5
GROUP BY class_name, session_date;`,
    },
    {
      id: 'd',
      text: 'Nothing. WHERE keeps only quiet sessions, so each class listed averages under 5.',
    },
  ],
  explanation:
    'WHERE filters single rows before grouping. Busy sessions are thrown away before AVG runs, so any class with even one quiet session is listed, and its average is worked out from its quiet sessions only, which makes it look quieter than it is. The test is about each class average, which only exists after GROUP BY, so it belongs in HAVING AVG(attendance) < 5.',
  fixedQuery: `SELECT class_name,
       ROUND(AVG(attendance), 1) AS avg_attendance
FROM   class_sessions
WHERE  session_date >= '2027-01-01'
  AND  session_date <  '2027-02-01'
GROUP BY class_name
HAVING AVG(attendance) < 5;`,
  whyAi:
    'Models collect every condition in the request and add them to WHERE next to the date filter. "Attendance below 5" reads like a row condition, and the word "average" earlier in the sentence is easy to attach only to the SELECT list.',
  setup: `CREATE TABLE class_sessions (session_id INTEGER, class_name TEXT, session_date TEXT, attendance INTEGER);
INSERT INTO class_sessions VALUES
  (1, 'Aqua Fit', '2027-01-05', 4),
  (2, 'Aqua Fit', '2027-01-12', 9),
  (3, 'Aqua Fit', '2027-01-19', 8),
  (4, 'Lane Basics', '2027-01-06', 3),
  (5, 'Lane Basics', '2027-01-13', 4),
  (6, 'Lane Basics', '2027-01-20', 5),
  (7, 'Masters', '2027-01-07', 12),
  (8, 'Masters', '2027-01-14', 10),
  (9, 'Toddler Splash', '2027-01-09', 2),
  (10, 'Toddler Splash', '2027-01-16', 5),
  (11, 'Water Polo', '2027-01-08', 7),
  (12, 'Water Polo', '2027-01-15', 6),
  (13, 'Water Polo', '2026-12-30', 1);`,
  expected: {
    rows: [
      ['Lane Basics', 4],
      ['Toddler Splash', 3.5],
    ],
  },
}

export default puzzle
