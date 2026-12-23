import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 72,
  publishDate: '2027-03-13',
  difficulty: 'easy',
  bugType: 'count_star_vs_distinct',
  status: 'draft',
  title: 'Free prints from the photo studio',
  prompt:
    'A photo studio offers several types of shoot, such as portrait, family and pet. It wants to send a free print to every client who has tried at least three different types. The table has one row per shoot. The AI wrote this query.',
  tables: [{ name: 'shoots', columns: ['shoot_id', 'client_id', 'shoot_type', 'shot_on'] }],
  aiQuery: `SELECT client_id
FROM   shoots
GROUP BY client_id
HAVING COUNT(*) >= 3;`,
  options: [
    {
      id: 'a',
      text: 'It should group by client_id and shoot_type, so each type is counted.',
      sql: `SELECT client_id FROM shoots GROUP BY client_id, shoot_type HAVING COUNT(*) >= 3;`,
    },
    {
      id: 'b',
      text: 'It should use COUNT(shoot_type), which counts the types per client.',
      sql: `SELECT client_id FROM shoots GROUP BY client_id HAVING COUNT(shoot_type) >= 3;`,
    },
    {
      id: 'c',
      text: 'COUNT(*) counts shoots, so three portraits are enough to qualify.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. It keeps each client who tried three types or more.',
    },
  ],
  explanation:
    'Inside each client group, COUNT(*) counts rows, and each row is one shoot. A client who comes back for the same type again and again passes the test without trying anything else. COUNT(DISTINCT shoot_type) counts each type once per client, which is what the offer is about.',
  fixedQuery: `SELECT client_id
FROM   shoots
GROUP BY client_id
HAVING COUNT(DISTINCT shoot_type) >= 3;`,
  whyAi:
    'HAVING COUNT(*) >= n is the standard shape for "at least n", so models reach for it quickly. The count is never shown in the result, so there is no number on screen that looks too high.',
  setup: `CREATE TABLE shoots (shoot_id INTEGER, client_id INTEGER, shoot_type TEXT, shot_on TEXT);
INSERT INTO shoots VALUES
  (1, 1, 'portrait', '2026-09-05'),
  (2, 1, 'family', '2026-11-14'),
  (3, 1, 'pet', '2027-01-23'),
  (4, 2, 'portrait', '2026-08-02'),
  (5, 2, 'portrait', '2026-10-17'),
  (6, 2, 'portrait', '2027-02-06'),
  (7, 3, 'family', '2026-07-12'),
  (8, 3, 'pet', '2026-12-05'),
  (9, 3, 'family', '2027-01-09'),
  (10, 4, 'newborn', '2026-06-20'),
  (11, 4, 'family', '2026-12-19'),
  (12, 4, 'family', '2027-01-30'),
  (13, 4, 'portrait', '2027-02-13'),
  (14, 5, 'pet', '2027-02-20');`,
  expected: {
    rows: [[1], [4]],
  },
}

export default puzzle
