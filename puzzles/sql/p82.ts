import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 82,
  publishDate: '2027-03-23',
  difficulty: 'medium',
  bugType: 'average_of_averages',
  status: 'draft',
  title: 'Time on the trampolines',
  prompt:
    'A trampoline park wants the average length of a visit, in minutes, across all visits from 15 to 21 February 2027, rounded to one decimal. Its till saves one row per day and session type, with the number of visits and their average length in minutes, such as 62.5. The AI wrote this query.',
  tables: [
    { name: 'session_summary', columns: ['day', 'session_type', 'visits', 'avg_minutes'] },
  ],
  aiQuery: `SELECT ROUND(AVG(avg_minutes), 1) AS avg_visit_minutes
FROM   session_summary
WHERE  day >= '2027-02-15'
  AND  day <  '2027-02-22';`,
  options: [
    {
      id: 'a',
      text: 'It should be SUM(avg_minutes) / SUM(visits), to get the minutes per visit.',
      sql: `SELECT ROUND(SUM(avg_minutes) / SUM(visits), 1) AS avg_visit_minutes FROM session_summary
WHERE day >= '2027-02-15' AND day < '2027-02-22';`,
    },
    {
      id: 'b',
      text: 'A day can have several rows, so it should average each day before the week.',
      sql: `WITH per_day AS (
  SELECT day, AVG(avg_minutes) AS day_avg FROM session_summary
  WHERE day >= '2027-02-15' AND day < '2027-02-22'
  GROUP BY day
)
SELECT ROUND(AVG(day_avg), 1) AS avg_visit_minutes FROM per_day;`,
    },
    {
      id: 'c',
      text: 'Every row counts the same, so a quiet session weighs as much as a full one.',
      correct: true,
    },
    {
      id: 'd',
      text: 'It should group by session_type, since visits differ from type to type.',
      sql: `SELECT ROUND(AVG(avg_minutes), 1) AS avg_visit_minutes FROM session_summary
WHERE day >= '2027-02-15' AND day < '2027-02-22'
GROUP BY session_type;`,
    },
  ],
  explanation:
    'Each row is already an average over many visits, and AVG gives every row one equal vote. A session with a handful of visits moves the result as much as a packed one. Multiplying avg_minutes by visits gives back the total minutes behind each row. Total minutes divided by total visits is the average length of a visit.',
  fixedQuery: `SELECT ROUND(SUM(avg_minutes * visits) / SUM(visits), 1) AS avg_visit_minutes
FROM   session_summary
WHERE  day >= '2027-02-15'
  AND  day <  '2027-02-22';`,
  whyAi:
    'The request asks for an average and the table has a column named avg_minutes, so AVG(avg_minutes) looks like a perfect match. Models rarely stop to ask how many visits stand behind each stored average.',
  setup: `CREATE TABLE session_summary (day TEXT, session_type TEXT, visits INTEGER, avg_minutes REAL);
INSERT INTO session_summary VALUES
  ('2027-02-14', 'open', 90, 95.0),
  ('2027-02-15', 'open', 40, 70.0),
  ('2027-02-15', 'toddler', 10, 45.0),
  ('2027-02-16', 'open', 60, 80.0),
  ('2027-02-16', 'toddler', 5, 40.0),
  ('2027-02-17', 'open', 20, 65.5);`,
  expected: {
    rows: [[70.8]],
  },
}

export default puzzle
