import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 18,
  publishDate: '2027-01-18',
  difficulty: 'medium',
  bugType: 'date_boundary_off_by_one',
  status: 'draft',
  title: 'November gym check-ins',
  prompt:
    'A gym wants the number of check-ins per member during November 2026. checkin_at stores a date and a time. The AI wrote this query.',
  tables: [{ name: 'checkins', columns: ['checkin_id', 'member_id', 'checkin_at'] }],
  aiQuery: `SELECT member_id,
       COUNT(*) AS checkins
FROM   checkins
WHERE  checkin_at BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY member_id;`,
  options: [
    {
      id: 'a',
      text: 'The range ends at midnight on 30 Nov, so later check-ins that day are lost.',
      correct: true,
    },
    {
      id: 'b',
      text: "The range should end at '2026-12-01 00:00:00' to take in all of 30 Nov.",
      sql: `SELECT member_id, COUNT(*) AS checkins FROM checkins
WHERE checkin_at BETWEEN '2026-11-01 00:00:00' AND '2026-12-01 00:00:00'
GROUP BY member_id;`,
    },
    {
      id: 'c',
      text: 'COUNT(*) should be COUNT(DISTINCT checkin_at) to avoid double counts.',
      sql: `SELECT member_id, COUNT(DISTINCT checkin_at) AS checkins FROM checkins
WHERE checkin_at BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY member_id;`,
    },
    {
      id: 'd',
      text: 'Nothing. BETWEEN includes both ends, so all of November is covered.',
    },
  ],
  explanation:
    "A date with no time means midnight, so the range stops at 30 Nov 00:00 and drops every check-in later that day. Ending BETWEEN at 1 Dec 00:00 overshoots the other way, since BETWEEN includes its end. Use checkin_at >= '2026-11-01' AND checkin_at < '2026-12-01'.",
  fixedQuery: `SELECT member_id,
       COUNT(*) AS checkins
FROM   checkins
WHERE  checkin_at >= '2026-11-01'
  AND  checkin_at <  '2026-12-01'
GROUP BY member_id;`,
  whyAi:
    'BETWEEN with the first and last day reads exactly like "during November". Models write it that way without checking whether the column also holds a time of day.',
  setup: `CREATE TABLE checkins (checkin_id INTEGER, member_id INTEGER, checkin_at TEXT);
INSERT INTO checkins VALUES
  (1, 1, '2026-10-31 20:15:00'),
  (2, 1, '2026-11-01 07:30:00'),
  (3, 1, '2026-11-30 18:45:00'),
  (4, 2, '2026-11-12 06:10:00'),
  (5, 2, '2026-11-30 07:05:00'),
  (6, 2, '2026-12-01 00:00:00'),
  (7, 3, '2026-11-15 19:20:00'),
  (8, 3, '2026-11-20 19:00:00'),
  (9, 4, '2026-11-30 21:00:00');`,
  expected: {
    rows: [
      [1, 2],
      [2, 2],
      [3, 2],
      [4, 1],
    ],
  },
}

export default puzzle
