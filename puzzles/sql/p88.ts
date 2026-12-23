import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 88,
  publishDate: '2027-03-29',
  difficulty: 'medium',
  bugType: 'case_without_else',
  status: 'draft',
  title: 'Skate hire at each session',
  prompt:
    "An ice rink runs a morning and an evening session every day. It wants one row for each of the two, showing what percentage of that session's February 2027 visits included skate hire, rounded to one decimal. Each row in visits is one visit, session is 'morning' or 'evening', and skate_hire is always 'yes' or 'no'. The AI wrote this query.",
  tables: [
    { name: 'visits', columns: ['visit_id', 'session', 'visited_on', 'skate_hire'] },
  ],
  aiQuery: `SELECT session,
       ROUND(100.0 * AVG(
         CASE WHEN skate_hire = 'yes' THEN 1.0 END
       ), 1) AS pct_hiring
FROM   visits
WHERE  visited_on >= '2027-02-01'
  AND  visited_on <  '2027-03-01'
GROUP BY session;`,
  options: [
    {
      id: 'a',
      text: 'AVG should be SUM, because the 1.0 values have to be added up, not averaged.',
      sql: `SELECT session,
       ROUND(100.0 * SUM(
         CASE WHEN skate_hire = 'yes' THEN 1.0 END
       ), 1) AS pct_hiring
FROM   visits
WHERE  visited_on >= '2027-02-01'
  AND  visited_on <  '2027-03-01'
GROUP BY session;`,
    },
    {
      id: 'b',
      text: 'Visits without hire become NULL and AVG skips them, so only hires are averaged.',
      correct: true,
    },
    {
      id: 'c',
      text: 'The 100.0 belongs inside the CASE, or the average is rounded before scaling.',
      sql: `SELECT session,
       ROUND(AVG(
         CASE WHEN skate_hire = 'yes' THEN 100.0 END
       ), 1) AS pct_hiring
FROM   visits
WHERE  visited_on >= '2027-02-01'
  AND  visited_on <  '2027-03-01'
GROUP BY session;`,
    },
    {
      id: 'd',
      text: 'The skate_hire test belongs in WHERE, so that AVG runs only on the right visits.',
      sql: `SELECT session,
       ROUND(100.0 * AVG(
         1.0
       ), 1) AS pct_hiring
FROM   visits
WHERE  visited_on >= '2027-02-01'
  AND  visited_on <  '2027-03-01'
  AND  skate_hire = 'yes'
GROUP BY session;`,
    },
  ],
  explanation:
    'A CASE with no ELSE returns NULL when nothing matches, and AVG ignores NULL. The visits without hire are left out of the division, so AVG only sees rows with the value 1.0. Every session with at least one hire shows 100.0, and a session with none shows NULL. Adding ELSE 0 brings the other visits back into the average.',
  fixedQuery: `SELECT session,
       ROUND(100.0 * AVG(
         CASE WHEN skate_hire = 'yes' THEN 1.0 ELSE 0 END
       ), 1) AS pct_hiring
FROM   visits
WHERE  visited_on >= '2027-02-01'
  AND  visited_on <  '2027-03-01'
GROUP BY session;`,
  whyAi:
    'SUM and COUNT over a CASE with no ELSE give the count people expect, so that short form is common in examples. Models carry it over to AVG, where the skipped rows should have been part of the division.',
  setup: `CREATE TABLE visits (visit_id INTEGER, session TEXT, visited_on TEXT, skate_hire TEXT);
INSERT INTO visits VALUES
  (1, 'morning', '2027-02-01', 'yes'),
  (2, 'morning', '2027-02-01', 'no'),
  (3, 'morning', '2027-02-06', 'no'),
  (4, 'morning', '2027-02-13', 'no'),
  (5, 'evening', '2027-02-05', 'yes'),
  (6, 'evening', '2027-02-05', 'yes'),
  (7, 'evening', '2027-02-26', 'no'),
  (8, 'evening', '2027-03-01', 'no');`,
  expected: {
    rows: [
      ['morning', 25],
      ['evening', 66.7],
    ],
  },
}

export default puzzle
