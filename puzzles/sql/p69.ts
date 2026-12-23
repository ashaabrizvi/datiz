import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 69,
  publishDate: '2027-03-10',
  difficulty: 'medium',
  bugType: 'limit_applied_too_early',
  status: 'draft',
  title: 'Local music chart for February',
  prompt:
    'A radio station wants a chart of its five most played songs by local artists in February 2027, most played first. The table has one row per song, plays is the number of plays in February, and no two songs have the same number. is_local is 1 for a local artist and 0 for any other. The AI wrote this query.',
  tables: [{ name: 'february_songs', columns: ['song_id', 'title', 'is_local', 'plays'] }],
  aiQuery: `SELECT title,
       plays
FROM (
  SELECT title, plays, is_local
  FROM   february_songs
  ORDER BY plays DESC
  LIMIT 5
) top_songs
WHERE  is_local = 1
ORDER BY plays DESC;`,
  options: [
    {
      id: 'a',
      text: 'ORDER BY has no effect inside a subquery, so LIMIT 5 picks any five songs.',
    },
    {
      id: 'b',
      text: 'The outer query needs LIMIT 5 as well, or the chart can run past five songs.',
      sql: `SELECT title, plays FROM (
  SELECT title, plays, is_local FROM february_songs ORDER BY plays DESC LIMIT 5
) top_songs
WHERE is_local = 1
ORDER BY plays DESC
LIMIT 5;`,
    },
    {
      id: 'c',
      text: 'The five songs are picked from all artists before the local ones are kept.',
      correct: true,
    },
    {
      id: 'd',
      text: 'is_local must be in the outer SELECT list before WHERE can filter on it.',
      sql: `SELECT title, plays, is_local FROM (
  SELECT title, plays, is_local FROM february_songs ORDER BY plays DESC LIMIT 5
) top_songs
WHERE is_local = 1
ORDER BY plays DESC;`,
    },
  ],
  explanation:
    'The subquery runs first and keeps the five most played songs of any artist. The outer WHERE then removes the songs that are not local, and nothing takes their place, so the chart comes up short whenever a song by another artist is in that first five. Filtering on is_local before LIMIT gives the five most played local songs.',
  fixedQuery: `SELECT title,
       plays
FROM   february_songs
WHERE  is_local = 1
ORDER BY plays DESC
LIMIT 5;`,
  whyAi:
    'Models often build a query in the order the request is worded: "five most played" becomes the inner step and "by local artists" is added around it. Each step looks right alone, but the order of the steps changes the answer.',
  setup: `CREATE TABLE february_songs (song_id INTEGER, title TEXT, is_local INTEGER, plays INTEGER);
INSERT INTO february_songs VALUES
  (1, 'Harbour Lights', 1, 96),
  (2, 'Paper Moons', 0, 112),
  (3, 'Slow Tram Home', 1, 74),
  (4, 'Copper Rain', 0, 88),
  (5, 'Kitchen Radio', 1, 81),
  (6, 'North Pier', 1, 52),
  (7, 'Glass Garden', 0, 69),
  (8, 'Second Bell', 1, 47),
  (9, 'Low Tide', 1, 33),
  (10, 'Fading Signal', 0, 41);`,
  expected: {
    ordered: true,
    rows: [
      ['Harbour Lights', 96],
      ['Kitchen Radio', 81],
      ['Slow Tram Home', 74],
      ['North Pier', 52],
      ['Second Bell', 47],
    ],
  },
}

export default puzzle
