import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 66,
  publishDate: '2027-03-07',
  difficulty: 'easy',
  bugType: 'numbers_stored_as_text',
  status: 'draft',
  title: 'Long shots at the golf range',
  prompt:
    "A golf range wants a list of every shot of 90 metres or more hit on 14 February 2027, in any order. The ball tracker saves distance_m as text holding whole metres, such as '75'. hit_on is a plain date with no time. The AI wrote this query.",
  tables: [
    { name: 'shots', columns: ['shot_id', 'bay', 'hit_on', 'distance_m'] },
  ],
  aiQuery: `SELECT shot_id,
       bay,
       distance_m
FROM   shots
WHERE  hit_on = '2027-02-14'
  AND  distance_m >= '90';`,
  options: [
    {
      id: 'a',
      text: "The test should be distance_m > '90', since >= lets in shots that are too short.",
      sql: `SELECT shot_id, bay, distance_m FROM shots
WHERE hit_on = '2027-02-14' AND distance_m > '90';`,
    },
    {
      id: 'b',
      text: "The date test should be hit_on LIKE '2027-02-14%', or some of the shots are missed.",
      sql: `SELECT shot_id, bay, distance_m FROM shots
WHERE hit_on LIKE '2027-02-14%' AND distance_m >= '90';`,
    },
    {
      id: 'c',
      text: "The distances are compared as text, so '150' sorts below '90' and is dropped.",
      correct: true,
    },
    {
      id: 'd',
      text: 'It needs ORDER BY distance_m DESC, or the longest shots are not returned.',
      sql: `SELECT shot_id, bay, distance_m FROM shots
WHERE hit_on = '2027-02-14' AND distance_m >= '90'
ORDER BY distance_m DESC;`,
    },
  ],
  explanation:
    "distance_m is text, so >= compares it one character at a time. '1' comes before '9', which puts '150' below '90', and shots of 100 metres or more fail the test. The list keeps shots of 90 to 99 metres and loses the longer ones. CAST(distance_m AS INTEGER) >= 90 compares the distances as numbers.",
  fixedQuery: `SELECT shot_id,
       bay,
       distance_m
FROM   shots
WHERE  hit_on = '2027-02-14'
  AND  CAST(distance_m AS INTEGER) >= 90;`,
  whyAi:
    'When a column is text, putting quotes around the number makes the types match and the error goes away. Models often stop at that point, although the comparison is now alphabetical.',
  setup: `CREATE TABLE shots (shot_id INTEGER, bay INTEGER, hit_on TEXT, distance_m TEXT);
INSERT INTO shots VALUES
  (1, 1, '2027-02-14', '95'),
  (2, 1, '2027-02-14', '120'),
  (3, 2, '2027-02-14', '75'),
  (4, 2, '2027-02-14', '90'),
  (5, 3, '2027-02-14', '185'),
  (6, 3, '2027-02-13', '140'),
  (7, 4, '2027-02-14', '60'),
  (8, 4, '2027-02-14', '104');`,
  expected: {
    rows: [
      [1, 1, '95'],
      [2, 1, '120'],
      [4, 2, '90'],
      [5, 3, '185'],
      [8, 4, '104'],
    ],
  },
}

export default puzzle
