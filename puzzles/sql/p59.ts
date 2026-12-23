import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 59,
  publishDate: '2027-02-28',
  difficulty: 'easy',
  bugType: 'max_from_different_rows',
  status: 'draft',
  title: 'Latest kiln firing per member',
  prompt:
    'A pottery studio charges members a fee each time it fires their work, and the fee depends on the size of the pieces. It wants one row per member with the date of their latest firing and the fee charged for that firing. A member has at most one firing a day. The AI wrote this query.',
  tables: [
    { name: 'firings', columns: ['firing_id', 'member_id', 'fired_on', 'fee'] },
  ],
  aiQuery: `SELECT member_id,
       MAX(fired_on) AS last_fired_on,
       MAX(fee) AS last_fee
FROM   firings
GROUP BY member_id;`,
  options: [
    {
      id: 'a',
      text: 'GROUP BY should also list fee, so that each fee stays with its own date.',
      sql: `SELECT member_id, MAX(fired_on) AS last_fired_on, MAX(fee) AS last_fee
FROM firings
GROUP BY member_id, fee;`,
    },
    {
      id: 'b',
      text: 'It needs ORDER BY last_fired_on DESC LIMIT 1 to pick out the latest firing.',
      sql: `SELECT member_id, MAX(fired_on) AS last_fired_on, MAX(fee) AS last_fee
FROM firings
GROUP BY member_id
ORDER BY last_fired_on DESC LIMIT 1;`,
    },
    {
      id: 'c',
      text: 'Each MAX is worked out on its own, so the fee can be from an older firing.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. Each member gets one row, with the latest date and the fee for it.',
    },
  ],
  explanation:
    "Each MAX looks at all of a member's rows by itself. MAX(fired_on) finds the latest date and MAX(fee) finds the highest fee, and nothing ties them to the same firing. A member who once fired a large piece and later fired a small one gets the new date next to the old, higher fee. Keeping only the row that holds the member's latest date returns the date and fee together.",
  fixedQuery: `SELECT f.member_id,
       f.fired_on AS last_fired_on,
       f.fee AS last_fee
FROM   firings f
WHERE  f.fired_on = (SELECT MAX(x.fired_on)
                     FROM   firings x
                     WHERE  x.member_id = f.member_id);`,
  whyAi:
    'With GROUP BY, every column that is not grouped must sit inside an aggregate, and wrapping each one in MAX is the quickest way to make the query run. The output has the right shape, so it reads like one record even when it mixes two.',
  setup: `CREATE TABLE firings (firing_id INTEGER, member_id INTEGER, fired_on TEXT, fee INTEGER);
INSERT INTO firings VALUES
  (1, 21, '2026-12-04', 30),
  (2, 21, '2027-01-15', 12),
  (3, 22, '2026-11-20', 8),
  (4, 22, '2027-02-02', 18),
  (5, 23, '2027-01-09', 25),
  (6, 24, '2026-10-30', 14),
  (7, 24, '2027-01-22', 40),
  (8, 24, '2027-02-11', 10);`,
  expected: {
    rows: [
      [21, '2027-01-15', 12],
      [22, '2027-02-02', 18],
      [23, '2027-01-09', 25],
      [24, '2027-02-11', 10],
    ],
  },
}

export default puzzle
