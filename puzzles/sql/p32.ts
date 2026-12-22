import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 32,
  publishDate: '2027-02-01',
  difficulty: 'easy',
  bugType: 'case_without_else',
  status: 'draft',
  title: 'January tickets by price band',
  prompt:
    "The cinema wants the number of tickets sold in January 2027 in each price band: 'Child' for prices under 8, 'Standard' for 8 up to and including 12, and 'Other' for every remaining ticket, such as recliner seats. The AI wrote this query.",
  tables: [{ name: 'tickets', columns: ['ticket_id', 'screening_date', 'price'] }],
  aiQuery: `SELECT CASE
         WHEN price < 8   THEN 'Child'
         WHEN price <= 12 THEN 'Standard'
       END AS band,
       COUNT(*) AS tickets
FROM   tickets
WHERE  screening_date >= '2027-01-01'
  AND  screening_date <  '2027-02-01'
GROUP BY band;`,
  options: [
    {
      id: 'a',
      text: 'price <= 12 should be price < 12, or a ticket at exactly 12 fits two bands.',
      sql: `SELECT CASE WHEN price < 8 THEN 'Child' WHEN price < 12 THEN 'Standard' END AS band,
  COUNT(*) AS tickets FROM tickets
WHERE screening_date >= '2027-01-01' AND screening_date < '2027-02-01'
GROUP BY band;`,
    },
    {
      id: 'b',
      text: "With no ELSE, tickets above 12 get a NULL band instead of 'Other'.",
      correct: true,
    },
    {
      id: 'c',
      text: 'COUNT(*) should be COUNT(price), so tickets with no price are not counted.',
      sql: `SELECT CASE WHEN price < 8 THEN 'Child' WHEN price <= 12 THEN 'Standard' END AS band,
  COUNT(price) AS tickets FROM tickets
WHERE screening_date >= '2027-01-01' AND screening_date < '2027-02-01'
GROUP BY band;`,
    },
    {
      id: 'd',
      text: "The end bound should be <= '2027-01-31', or tickets on 31 January are left out.",
      sql: `SELECT CASE WHEN price < 8 THEN 'Child' WHEN price <= 12 THEN 'Standard' END AS band,
  COUNT(*) AS tickets FROM tickets
WHERE screening_date >= '2027-01-01' AND screening_date <= '2027-01-31'
GROUP BY band;`,
    },
  ],
  explanation:
    "A CASE with no ELSE returns NULL for any row that matches none of its WHEN branches. Every ticket priced above 12 gets a NULL band, so those tickets are counted under a blank label and there is no 'Other' row in the report. Adding ELSE 'Other' puts them in the band the cinema asked for.",
  fixedQuery: `SELECT CASE
         WHEN price < 8   THEN 'Child'
         WHEN price <= 12 THEN 'Standard'
         ELSE 'Other'
       END AS band,
       COUNT(*) AS tickets
FROM   tickets
WHERE  screening_date >= '2027-01-01'
  AND  screening_date <  '2027-02-01'
GROUP BY band;`,
  whyAi:
    'Models write one WHEN for each band that has a clear rule, and a catch all like "every remaining ticket" has no condition to turn into a WHEN. The ELSE is easy to forget because the query still runs and still counts every ticket, only under a NULL band.',
  setup: `CREATE TABLE tickets (ticket_id INTEGER, screening_date TEXT, price INTEGER);
INSERT INTO tickets VALUES
  (1, '2027-01-03', 6),
  (2, '2027-01-03', 6),
  (3, '2027-01-08', 10),
  (4, '2027-01-15', 12),
  (5, '2027-01-15', 15),
  (6, '2027-01-31', 18),
  (7, '2027-02-01', 6),
  (8, '2026-12-31', 15);`,
  expected: {
    rows: [
      ['Child', 2],
      ['Standard', 2],
      ['Other', 2],
    ],
  },
}

export default puzzle
