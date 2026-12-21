import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 37,
  publishDate: '2027-02-07',
  difficulty: 'medium',
  bugType: 'round_before_sum',
  status: 'draft',
  title: 'December fare revenue by route',
  prompt:
    "The ferry company wants total fare revenue for each route in December 2026, with each route's total rounded to a whole number for a slide. Fares are stored with two decimal places, such as 7.45. The AI wrote this query.",
  tables: [{ name: 'tickets', columns: ['ticket_id', 'route', 'sail_date', 'fare'] }],
  aiQuery: `SELECT route,
       SUM(ROUND(fare, 0)) AS revenue
FROM   tickets
WHERE  sail_date >= '2026-12-01'
  AND  sail_date <  '2027-01-01'
GROUP BY route;`,
  options: [
    {
      id: 'a',
      text: 'ROUND(fare, 0) should be ROUND(fare, 2), since fares are stored to the cent.',
      sql: `SELECT route, SUM(ROUND(fare, 2)) AS revenue FROM tickets
WHERE sail_date >= '2026-12-01' AND sail_date < '2027-01-01'
GROUP BY route;`,
    },
    {
      id: 'b',
      text: 'Nothing. Rounding each fare first gives the same total as rounding the sum.',
    },
    {
      id: 'c',
      text: 'SUM skips NULL fares, so it should be SUM(COALESCE(ROUND(fare, 0), 0)).',
      sql: `SELECT route, SUM(COALESCE(ROUND(fare, 0), 0)) AS revenue FROM tickets
WHERE sail_date >= '2026-12-01' AND sail_date < '2027-01-01'
GROUP BY route;`,
    },
    {
      id: 'd',
      text: 'Each fare is rounded before it is added, so the rounding errors pile up.',
      correct: true,
    },
  ],
  explanation:
    'ROUND inside SUM rounds every ticket to a whole number before adding. Each ticket is off by up to half a unit, and when many fares round the same way the errors add up, so the route total drifts well away from the real revenue. Summing the exact fares and rounding once, ROUND(SUM(fare), 0), gives the true total rounded for the slide.',
  fixedQuery: `SELECT route,
       ROUND(SUM(fare), 0) AS revenue
FROM   tickets
WHERE  sail_date >= '2026-12-01'
  AND  sail_date <  '2027-01-01'
GROUP BY route;`,
  whyAi:
    'Rounding is often applied to the column being shown, and fare is the column the model sees. Putting ROUND next to the column instead of around the aggregate looks equally tidy, and the error stays small on a few test rows.',
  setup: `CREATE TABLE tickets (ticket_id INTEGER, route TEXT, sail_date TEXT, fare NUMERIC);
INSERT INTO tickets VALUES
  (1, 'North Pier', '2026-12-02', 4.40),
  (2, 'North Pier', '2026-12-02', 4.40),
  (3, 'North Pier', '2026-12-09', 4.40),
  (4, 'North Pier', '2026-12-16', 4.40),
  (5, 'North Pier', '2026-12-23', 6.30),
  (6, 'Island Loop', '2026-12-05', 7.45),
  (7, 'Island Loop', '2026-12-12', 7.45),
  (8, 'Island Loop', '2026-12-19', 7.45),
  (9, 'Island Loop', '2026-11-28', 7.45);`,
  expected: {
    rows: [
      ['North Pier', 24],
      ['Island Loop', 22],
    ],
  },
}

export default puzzle
