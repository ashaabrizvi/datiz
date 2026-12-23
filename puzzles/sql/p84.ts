import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 84,
  publishDate: '2027-03-25',
  difficulty: 'easy',
  bugType: 'order_by_ties_limit',
  status: 'draft',
  title: 'Making room on the game shelf',
  prompt:
    'A board game cafe has room to sell off exactly 3 games and wants its least played ones. When two games have been played equally often, the one bought earlier should be sold first. No two games were bought on the same day. The AI wrote this query.',
  tables: [
    { name: 'games', columns: ['game_id', 'title', 'times_played', 'bought_on'] },
  ],
  aiQuery: `SELECT game_id,
       title
FROM   games
ORDER BY times_played
LIMIT 3;`,
  options: [
    {
      id: 'a',
      text: 'The sort needs DESC, so that the least played games come first in the list.',
      sql: `SELECT game_id,
       title
FROM   games
ORDER BY times_played DESC
LIMIT 3;`,
    },
    {
      id: 'b',
      text: 'RANK() <= 3 should replace LIMIT 3, so that all tied games make the list.',
      sql: `WITH ranked AS (
  SELECT game_id, title, RANK() OVER (ORDER BY times_played) AS rnk FROM games
)
SELECT game_id, title FROM ranked WHERE rnk <= 3;`,
    },
    {
      id: 'c',
      text: 'It sorts by plays only, so when games tie, the wrong one may be picked.',
      correct: true,
    },
    {
      id: 'd',
      text: 'LIMIT runs before ORDER BY, so it sorts three games taken from anywhere.',
      sql: `SELECT game_id, title FROM (
  SELECT game_id, title, times_played FROM games LIMIT 3
) t
ORDER BY times_played;`,
    },
  ],
  explanation:
    "ORDER BY times_played says nothing about which of two equally played games comes first, so the database may return them in any order. If the tie falls at the third spot, LIMIT 3 may keep the newer game and leave out the older one. Adding bought_on as a second sort column applies the cafe's own rule and gives the same three games every time.",
  fixedQuery: `SELECT game_id,
       title
FROM   games
ORDER BY times_played, bought_on
LIMIT 3;`,
  whyAi:
    'Models turn "the 3 lowest" into ORDER BY and LIMIT straight away and treat the tie rule as a side note. The query returns three believable rows, so the missing sort column does not show.',
  setup: `CREATE TABLE games (game_id INTEGER, title TEXT, times_played INTEGER, bought_on TEXT);
INSERT INTO games VALUES
  (1, 'Harbour Traders', 2, '2024-05-10'),
  (2, 'Moon Garden', 5, '2025-09-02'),
  (3, 'Lantern Maze', 3, '2023-11-18'),
  (4, 'Clockwork Owls', 5, '2022-03-07'),
  (5, 'Tiny Orchards', 9, '2021-08-25');`,
  expected: {
    rows: [
      [1, 'Harbour Traders'],
      [3, 'Lantern Maze'],
      [4, 'Clockwork Owls'],
    ],
  },
}

export default puzzle
