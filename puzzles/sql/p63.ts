import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 63,
  publishDate: '2027-03-04',
  difficulty: 'medium',
  bugType: 'in_means_any_not_all',
  status: 'draft',
  title: 'Learners ready for the road test',
  prompt:
    "A driving school books a road test once a learner has passed both the theory test and the mock drive. The passes table has one row for each item a learner has passed, and item can be 'theory', 'mock drive', 'eyesight' or 'motorway'. The school wants each learner who is ready to book, listed once. The AI wrote this query.",
  tables: [
    { name: 'learners', columns: ['learner_id', 'learner_name'] },
    { name: 'passes', columns: ['learner_id', 'item', 'passed_on'] },
  ],
  aiQuery: `SELECT DISTINCT l.learner_id,
       l.learner_name
FROM   learners l
JOIN   passes p ON p.learner_id = l.learner_id
WHERE  p.item IN ('theory', 'mock drive');`,
  options: [
    {
      id: 'a',
      text: 'DISTINCT should go, since it removes learners who have passed both items.',
      sql: `SELECT l.learner_id, l.learner_name
FROM learners l JOIN passes p ON p.learner_id = l.learner_id
WHERE p.item IN ('theory', 'mock drive');`,
    },
    {
      id: 'b',
      text: 'IN accepts a row for either item, so a learner with just one pass is listed.',
      correct: true,
    },
    {
      id: 'c',
      text: "IN should be p.item = 'theory' AND p.item = 'mock drive', to ask for both.",
      sql: `SELECT DISTINCT l.learner_id, l.learner_name
FROM learners l JOIN passes p ON p.learner_id = l.learner_id
WHERE p.item = 'theory' AND p.item = 'mock drive';`,
    },
    {
      id: 'd',
      text: 'The item test should be in the ON clause, so it applies to each learner in turn.',
      sql: `SELECT DISTINCT l.learner_id, l.learner_name
FROM learners l JOIN passes p ON p.learner_id = l.learner_id AND p.item IN ('theory', 'mock drive');`,
    },
  ],
  explanation:
    "WHERE checks one row of passes at a time, and IN is true when that row is either item. A learner who has passed only the theory test still has a matching row, so they are listed as ready. Grouping by learner and keeping those with two different items among 'theory' and 'mock drive' checks for both.",
  fixedQuery: `SELECT l.learner_id,
       l.learner_name
FROM   learners l
JOIN   passes p ON p.learner_id = l.learner_id
WHERE  p.item IN ('theory', 'mock drive')
GROUP BY l.learner_id, l.learner_name
HAVING COUNT(DISTINCT p.item) = 2;`,
  whyAi:
    "Models see two named items in the request and put them in an IN list, which is the usual way to filter on several values. The word \"both\" is about a learner's whole set of rows, and a filter on single rows cannot express that.",
  setup: `CREATE TABLE learners (learner_id INTEGER, learner_name TEXT);
INSERT INTO learners VALUES
  (1, 'Asha'),
  (2, 'Colm'),
  (3, 'Yuki'),
  (4, 'Marta'),
  (5, 'Idris');
CREATE TABLE passes (learner_id INTEGER, item TEXT, passed_on TEXT);
INSERT INTO passes VALUES
  (1, 'eyesight', '2026-11-03'),
  (1, 'theory', '2026-12-08'),
  (1, 'mock drive', '2027-02-10'),
  (2, 'theory', '2027-01-14'),
  (2, 'eyesight', '2026-12-01'),
  (3, 'mock drive', '2027-02-17'),
  (4, 'theory', '2027-01-21'),
  (4, 'mock drive', '2027-02-24'),
  (5, 'eyesight', '2027-02-02');`,
  expected: {
    rows: [
      [1, 'Asha'],
      [4, 'Marta'],
    ],
  },
}

export default puzzle
