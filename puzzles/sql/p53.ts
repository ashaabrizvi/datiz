import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 53,
  publishDate: '2027-02-22',
  difficulty: 'easy',
  bugType: 'distinct_hides_problem',
  status: 'draft',
  title: 'League night score sheet',
  prompt:
    'A bowling alley prints a score sheet for league night on 12 February 2027, with one line per game showing the bowler name and the score. Each bowler plays several games. The AI wrote this query.',
  tables: [
    { name: 'games', columns: ['game_id', 'bowler_id', 'played_on', 'score'] },
    { name: 'bowlers', columns: ['bowler_id', 'bowler_name'] },
  ],
  aiQuery: `SELECT DISTINCT b.bowler_name,
       g.score
FROM   games g
JOIN   bowlers b ON b.bowler_id = g.bowler_id
WHERE  g.played_on = '2027-02-12';`,
  options: [
    {
      id: 'a',
      text: 'It should LEFT JOIN bowlers, so games with no bowler profile still print.',
      sql: `SELECT DISTINCT b.bowler_name, g.score FROM games g
LEFT JOIN bowlers b ON b.bowler_id = g.bowler_id
WHERE g.played_on = '2027-02-12';`,
    },
    {
      id: 'b',
      text: 'Nothing. DISTINCT only removes copies that the join could create.',
    },
    {
      id: 'c',
      text: 'GROUP BY bowler_name, score is safer than DISTINCT for a printed list.',
      sql: `SELECT b.bowler_name, g.score FROM games g
JOIN bowlers b ON b.bowler_id = g.bowler_id
WHERE g.played_on = '2027-02-12'
GROUP BY b.bowler_name, g.score;`,
    },
    {
      id: 'd',
      text: 'DISTINCT drops a game when a bowler scores the same in two games.',
      correct: true,
    },
  ],
  explanation:
    'Each bowler has one row in bowlers, so the join cannot repeat a game and DISTINCT has nothing to clean up. What it does do is merge lines that look alike: if a bowler gets the same score in two games, the sheet shows one line and a real game disappears. Removing DISTINCT gives one line per game.',
  fixedQuery: `SELECT b.bowler_name,
       g.score
FROM   games g
JOIN   bowlers b ON b.bowler_id = g.bowler_id
WHERE  g.played_on = '2027-02-12';`,
  whyAi:
    'Models often add DISTINCT to a list as a safety step against duplicates. It makes the output look tidy, but nobody checks whether two different rows can share the same values.',
  setup: `CREATE TABLE games (game_id INTEGER, bowler_id INTEGER, played_on TEXT, score INTEGER);
INSERT INTO games VALUES
  (1, 1, '2027-02-12', 180),
  (2, 1, '2027-02-12', 180),
  (3, 1, '2027-02-12', 165),
  (4, 2, '2027-02-12', 150),
  (5, 2, '2027-02-12', 162),
  (6, 3, '2027-02-12', 201),
  (7, 3, '2027-02-12', 199),
  (8, 1, '2027-02-05', 170);
CREATE TABLE bowlers (bowler_id INTEGER, bowler_name TEXT);
INSERT INTO bowlers VALUES
  (1, 'Ravi'),
  (2, 'Ines'),
  (3, 'Tomas');`,
  expected: {
    rows: [
      ['Ravi', 180],
      ['Ravi', 180],
      ['Ravi', 165],
      ['Ines', 150],
      ['Ines', 162],
      ['Tomas', 201],
      ['Tomas', 199],
    ],
  },
}

export default puzzle
