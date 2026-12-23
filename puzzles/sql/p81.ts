import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 81,
  publishDate: '2027-03-22',
  difficulty: 'medium',
  bugType: 'not_in_with_nulls',
  status: 'draft',
  title: 'Plot holders free to mentor',
  prompt:
    'A garden allotment site pairs some plot holders with a more experienced one as a mentor. mentor_id holds the member_id of a plot holder\'s mentor, and is NULL for anyone without a mentor. The site wants every plot holder who is not mentoring anybody, so it can ask them to help. The AI wrote this query.',
  tables: [
    { name: 'plot_holders', columns: ['member_id', 'name', 'plot_no', 'mentor_id'] },
  ],
  aiQuery: `SELECT member_id,
       name
FROM   plot_holders
WHERE  member_id NOT IN (
  SELECT mentor_id
  FROM   plot_holders
);`,
  options: [
    {
      id: 'a',
      text: 'The columns are swapped; it should look for mentor_id NOT IN the member_id list.',
      sql: `SELECT member_id, name FROM plot_holders
WHERE mentor_id NOT IN (SELECT member_id FROM plot_holders);`,
    },
    {
      id: 'b',
      text: 'It only needs WHERE mentor_id IS NULL, which finds everyone not mentoring.',
      sql: `SELECT member_id, name FROM plot_holders WHERE mentor_id IS NULL;`,
    },
    {
      id: 'c',
      text: 'The outer query should first leave out plot holders who have no mentor.',
      sql: `SELECT member_id, name FROM plot_holders
WHERE mentor_id IS NOT NULL
  AND member_id NOT IN (SELECT mentor_id FROM plot_holders);`,
    },
    {
      id: 'd',
      text: 'The mentor list contains NULL, so the NOT IN test is never true for anyone.',
      correct: true,
    },
  ],
  explanation:
    'The subquery returns the mentor_id of every plot holder, including the NULLs of those without a mentor. NOT IN needs member_id to differ from every value in the list, and comparing with NULL gives unknown, not true. No plot holder can pass, so the query returns no rows and it looks as if everybody is already a mentor. NOT EXISTS only looks for a matching row, so NULLs do no harm.',
  fixedQuery: `SELECT p.member_id,
       p.name
FROM   plot_holders p
WHERE  NOT EXISTS (
  SELECT 1
  FROM   plot_holders m
  WHERE  m.mentor_id = p.member_id
);`,
  whyAi:
    '"Not in the list of mentors" turns into NOT IN almost word for word. Models think of the subquery as a list of mentors, but it is really one value per plot holder, with an empty one for each person who has no mentor.',
  setup: `CREATE TABLE plot_holders (member_id INTEGER, name TEXT, plot_no INTEGER, mentor_id INTEGER);
INSERT INTO plot_holders VALUES
  (1, 'Holder A', 12, NULL),
  (2, 'Holder B', 4, 1),
  (3, 'Holder C', 9, 1),
  (4, 'Holder D', 15, 2),
  (5, 'Holder E', 3, NULL),
  (6, 'Holder F', 7, 5);`,
  expected: {
    rows: [[3, 'Holder C'], [4, 'Holder D'], [6, 'Holder F']],
  },
}

export default puzzle
