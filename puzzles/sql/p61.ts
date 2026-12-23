import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 61,
  publishDate: '2027-03-02',
  difficulty: 'medium',
  bugType: 'pairs_counted_twice',
  status: 'draft',
  title: 'Games needed at the chess club',
  prompt:
    'A chess club puts each player in one section. In the spring event, everyone plays one game against every other player in their section. The club wants the number of games each section needs, so it can book boards. Every section has at least two players. The AI wrote this query.',
  tables: [
    { name: 'players', columns: ['player_id', 'player_name', 'section'] },
  ],
  aiQuery: `SELECT a.section,
       COUNT(*) AS games
FROM   players a
JOIN   players b
       ON  b.section = a.section
      AND  b.player_id <> a.player_id
GROUP BY a.section;`,
  options: [
    {
      id: 'a',
      text: 'The <> test should go, since matching on section already pairs up the players.',
      sql: `SELECT a.section, COUNT(*) AS games
FROM players a JOIN players b ON b.section = a.section
GROUP BY a.section;`,
    },
    {
      id: 'b',
      text: 'COUNT(*) should be COUNT(DISTINCT a.player_id), so no player is repeated.',
      sql: `SELECT a.section, COUNT(DISTINCT a.player_id) AS games
FROM players a JOIN players b ON b.section = a.section AND b.player_id <> a.player_id
GROUP BY a.section;`,
    },
    {
      id: 'c',
      text: 'Nothing. Each player meets everyone else in the section once, as asked.',
    },
    {
      id: 'd',
      text: 'The <> test lets the same two players match in both orders, as two games.',
      correct: true,
    },
  ],
  explanation:
    'The self join looks at every player from both sides. For any two players in a section, one row has the first as a and the second as b, and another row has them swapped. Both rows pass the <> test, so every game is counted twice. Using b.player_id > a.player_id keeps one row for each pair, and still stops a player from being matched with themselves.',
  fixedQuery: `SELECT a.section,
       COUNT(*) AS games
FROM   players a
JOIN   players b
       ON  b.section = a.section
      AND  b.player_id > a.player_id
GROUP BY a.section;`,
  whyAi:
    'In a self join, the well known trap is matching a row with itself, and <> is the usual cure. Models add it and stop there. The mirrored rows raise no error, and a count does not show that they are the same pairs.',
  setup: `CREATE TABLE players (player_id INTEGER, player_name TEXT, section TEXT);
INSERT INTO players VALUES
  (1, 'Ines', 'A'),
  (2, 'Rowan', 'A'),
  (3, 'Dev', 'A'),
  (4, 'Lotte', 'A'),
  (5, 'Sami', 'B'),
  (6, 'Greta', 'B'),
  (7, 'Oskar', 'B'),
  (8, 'Nia', 'B'),
  (9, 'Pavel', 'B'),
  (10, 'Hana', 'C'),
  (11, 'Luis', 'C');`,
  expected: {
    rows: [
      ['A', 6],
      ['B', 10],
      ['C', 1],
    ],
  },
}

export default puzzle
