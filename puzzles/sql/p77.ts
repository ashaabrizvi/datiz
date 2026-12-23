import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 77,
  publishDate: '2027-03-18',
  difficulty: 'medium',
  bugType: 'left_join_made_inner',
  status: 'draft',
  title: 'Parts used on paid work',
  prompt:
    'A bike repair shop is deciding which parts to stop stocking. It wants every part in its catalogue with the number of units fitted on paid work, showing 0 for parts with none. is_warranty is 1 when a part was fitted under warranty and 0 when the work was paid for. The AI wrote this query.',
  tables: [
    { name: 'parts', columns: ['part_id', 'part_name'] },
    { name: 'fittings', columns: ['fitting_id', 'part_id', 'quantity', 'is_warranty'] },
  ],
  aiQuery: `SELECT p.part_id,
       p.part_name,
       COALESCE(SUM(f.quantity), 0) AS units_fitted
FROM   parts p
LEFT JOIN fittings f ON f.part_id = p.part_id
WHERE  f.is_warranty = 0
GROUP BY p.part_id, p.part_name;`,
  options: [
    {
      id: 'a',
      text: 'COALESCE belongs inside, as SUM(COALESCE(f.quantity, 0)), for zeros to show.',
      sql: `SELECT p.part_id, p.part_name, SUM(COALESCE(f.quantity, 0)) AS units_fitted
FROM parts p
LEFT JOIN fittings f ON f.part_id = p.part_id
WHERE f.is_warranty = 0
GROUP BY p.part_id, p.part_name;`,
    },
    {
      id: 'b',
      text: 'It should group by f.part_id, since the units being added are in fittings.',
      sql: `SELECT f.part_id, p.part_name, COALESCE(SUM(f.quantity), 0) AS units_fitted
FROM parts p
LEFT JOIN fittings f ON f.part_id = p.part_id
WHERE f.is_warranty = 0
GROUP BY f.part_id, p.part_name;`,
    },
    {
      id: 'c',
      text: 'The is_warranty test in WHERE removes every part that had no paid work.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. The LEFT JOIN keeps every part, and COALESCE turns gaps into 0.',
    },
  ],
  explanation:
    'WHERE runs after the join and before the grouping. A part that was never fitted has a NULL is_warranty, and a part fitted only under warranty has 1, so neither passes the test. Those parts are gone before COALESCE could show a 0, and they are the very parts the shop is asking about. Moving the test into the ON clause limits which fittings match and keeps every part.',
  fixedQuery: `SELECT p.part_id,
       p.part_name,
       COALESCE(SUM(f.quantity), 0) AS units_fitted
FROM   parts p
LEFT JOIN fittings f
       ON  f.part_id = p.part_id
      AND  f.is_warranty = 0
GROUP BY p.part_id, p.part_name;`,
  whyAi:
    'The request says "every part" and "showing 0", so models add LEFT JOIN and COALESCE and treat those two needs as done. The paid work rule then goes in WHERE like any other filter, and nobody checks it against the unmatched rows.',
  setup: `CREATE TABLE parts (part_id INTEGER, part_name TEXT);
CREATE TABLE fittings (fitting_id INTEGER, part_id INTEGER, quantity INTEGER, is_warranty INTEGER);
INSERT INTO parts VALUES
  (1, 'Brake pads'),
  (2, 'Chain'),
  (3, 'Inner tube'),
  (4, 'Saddle');
INSERT INTO fittings VALUES
  (1, 1, 2, 0),
  (2, 1, 1, 1),
  (3, 2, 1, 1),
  (4, 3, 4, 0),
  (5, 3, 1, 0);`,
  expected: {
    rows: [[1, 'Brake pads', 2], [2, 'Chain', 0], [3, 'Inner tube', 5], [4, 'Saddle', 0]],
  },
}

export default puzzle
