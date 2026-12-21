import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 55,
  publishDate: '2027-02-25',
  difficulty: 'medium',
  bugType: 'union_vs_union_all',
  status: 'draft',
  title: 'Daily museum visits',
  prompt:
    'A museum wants the number of visits per day for 1 to 7 February 2027. Members scan a card and everyone else scans a day ticket, and every scan is one visit. Member numbers and ticket numbers are two separate series, each starting at 1. The AI wrote this query.',
  tables: [
    { name: 'member_scans', columns: ['scan_id', 'member_id', 'scanned_on'] },
    { name: 'ticket_scans', columns: ['scan_id', 'ticket_id', 'scanned_on'] },
  ],
  aiQuery: `SELECT scanned_on,
       COUNT(*) AS visits
FROM (
  SELECT member_id AS visitor_id, scanned_on FROM member_scans
  UNION
  SELECT ticket_id, scanned_on FROM ticket_scans
) v
WHERE  scanned_on >= '2027-02-01'
  AND  scanned_on <  '2027-02-08'
GROUP BY scanned_on;`,
  options: [
    {
      id: 'a',
      text: 'UNION removes repeated rows, so two real visits that look alike count once.',
      correct: true,
    },
    {
      id: 'b',
      text: 'COUNT(*) should be COUNT(DISTINCT visitor_id), so repeat visits count once.',
      sql: `SELECT scanned_on, COUNT(DISTINCT visitor_id) AS visits
FROM (
  SELECT member_id AS visitor_id, scanned_on FROM member_scans
  UNION
  SELECT ticket_id, scanned_on FROM ticket_scans
) v
WHERE scanned_on >= '2027-02-01' AND scanned_on < '2027-02-08'
GROUP BY scanned_on;`,
    },
    {
      id: 'c',
      text: 'Nothing. UNION stacks the two scan tables, which is what a total needs.',
    },
    {
      id: 'd',
      text: 'The second SELECT must also alias ticket_id AS visitor_id to line up.',
      sql: `SELECT scanned_on, COUNT(*) AS visits
FROM (
  SELECT member_id AS visitor_id, scanned_on FROM member_scans
  UNION
  SELECT ticket_id AS visitor_id, scanned_on FROM ticket_scans
) v
WHERE scanned_on >= '2027-02-01' AND scanned_on < '2027-02-08'
GROUP BY scanned_on;`,
    },
  ],
  explanation:
    'UNION stacks the two lists and then removes any row that appears more than once, within a list or across both. Member numbers and ticket numbers overlap, so a member and a ticket holder with the same number on the same day give two identical rows, and so does a member who scans in twice on one day. Each of those pairs is two visits but is counted once. UNION ALL keeps every scan.',
  fixedQuery: `SELECT scanned_on,
       COUNT(*) AS visits
FROM (
  SELECT member_id AS visitor_id, scanned_on FROM member_scans
  UNION ALL
  SELECT ticket_id, scanned_on FROM ticket_scans
) v
WHERE  scanned_on >= '2027-02-01'
  AND  scanned_on <  '2027-02-08'
GROUP BY scanned_on;`,
  whyAi:
    'Models often add an id column to the stacked rows and assume that keeps them apart, then use UNION by habit. An id is only unique inside its own table, so rows from two sources can still match exactly.',
  setup: `CREATE TABLE member_scans (scan_id INTEGER, member_id INTEGER, scanned_on TEXT);
INSERT INTO member_scans VALUES
  (1, 7, '2027-02-01'),
  (2, 7, '2027-02-01'),
  (3, 12, '2027-02-01'),
  (4, 12, '2027-02-02'),
  (5, 3, '2027-02-03'),
  (6, 5, '2027-01-31');
CREATE TABLE ticket_scans (scan_id INTEGER, ticket_id INTEGER, scanned_on TEXT);
INSERT INTO ticket_scans VALUES
  (1, 101, '2027-02-01'),
  (2, 12, '2027-02-02'),
  (3, 102, '2027-02-03'),
  (4, 103, '2027-02-03');`,
  expected: {
    rows: [
      ['2027-02-01', 4],
      ['2027-02-02', 2],
      ['2027-02-03', 3],
    ],
  },
}

export default puzzle
