import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 21,
  publishDate: '2027-01-21',
  difficulty: 'medium',
  bugType: 'left_join_made_inner',
  status: 'draft',
  title: 'December grooming appointments',
  prompt:
    'A dog grooming salon wants every groomer with their number of December 2026 appointments, showing 0 for groomers with none. The AI wrote this query.',
  tables: [
    { name: 'groomers', columns: ['groomer_id', 'groomer_name'] },
    { name: 'appointments', columns: ['appt_id', 'groomer_id', 'appt_date'] },
  ],
  aiQuery: `SELECT g.groomer_id,
       g.groomer_name,
       COUNT(a.appt_id) AS appointments
FROM   groomers g
LEFT JOIN appointments a ON a.groomer_id = g.groomer_id
WHERE  a.appt_date >= '2026-12-01'
  AND  a.appt_date <  '2027-01-01'
GROUP BY g.groomer_id, g.groomer_name;`,
  options: [
    {
      id: 'a',
      text: 'The WHERE date filter drops groomers with no December rows, undoing the LEFT JOIN.',
      correct: true,
    },
    {
      id: 'b',
      text: 'COUNT(a.appt_id) should be COUNT(*) so groomers with no visits get counted.',
      sql: `SELECT g.groomer_id, g.groomer_name, COUNT(*) AS appointments
FROM groomers g
LEFT JOIN appointments a ON a.groomer_id = g.groomer_id
WHERE a.appt_date >= '2026-12-01' AND a.appt_date < '2027-01-01'
GROUP BY g.groomer_id, g.groomer_name;`,
    },
    {
      id: 'c',
      text: "The date range should be BETWEEN '2026-12-01' AND '2026-12-31' instead.",
      sql: `SELECT g.groomer_id, g.groomer_name, COUNT(a.appt_id) AS appointments
FROM groomers g
LEFT JOIN appointments a ON a.groomer_id = g.groomer_id
WHERE a.appt_date BETWEEN '2026-12-01' AND '2026-12-31'
GROUP BY g.groomer_id, g.groomer_name;`,
    },
    {
      id: 'd',
      text: 'GROUP BY should use a.groomer_id, the column the count comes from.',
      sql: `SELECT g.groomer_id, g.groomer_name, COUNT(a.appt_id) AS appointments
FROM groomers g
LEFT JOIN appointments a ON a.groomer_id = g.groomer_id
WHERE a.appt_date >= '2026-12-01' AND a.appt_date < '2027-01-01'
GROUP BY a.groomer_id, g.groomer_name;`,
    },
  ],
  explanation:
    'For a groomer with no December appointments, the LEFT JOIN fills appt_date with NULL, and the WHERE check on NULL is never true. Those groomers are filtered out, so the zeros never appear. Move the date conditions into the ON clause so they limit the matches, not the groomers.',
  fixedQuery: `SELECT g.groomer_id,
       g.groomer_name,
       COUNT(a.appt_id) AS appointments
FROM   groomers g
LEFT JOIN appointments a
       ON  a.groomer_id = g.groomer_id
      AND  a.appt_date >= '2026-12-01'
      AND  a.appt_date <  '2027-01-01'
GROUP BY g.groomer_id, g.groomer_name;`,
  whyAi:
    'Models put every filter in WHERE by habit. They pick LEFT JOIN because the request says "every groomer", but do not see that a WHERE on the right table cancels it.',
  setup: `CREATE TABLE groomers (groomer_id INTEGER, groomer_name TEXT);
INSERT INTO groomers VALUES
  (1, 'Pip'),
  (2, 'Juno'),
  (3, 'Bram'),
  (4, 'Tess');
CREATE TABLE appointments (appt_id INTEGER, groomer_id INTEGER, appt_date TEXT);
INSERT INTO appointments VALUES
  (1, 1, '2026-12-02'),
  (2, 1, '2026-12-09'),
  (3, 2, '2026-12-05'),
  (4, 3, '2026-11-28'),
  (5, 3, '2026-11-30'),
  (6, 2, '2026-12-18'),
  (7, 1, '2026-12-23');`,
  expected: {
    rows: [
      [1, 'Pip', 3],
      [2, 'Juno', 2],
      [3, 'Bram', 0],
      [4, 'Tess', 0],
    ],
  },
}

export default puzzle
