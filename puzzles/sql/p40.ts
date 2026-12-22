import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 40,
  publishDate: '2027-02-09',
  difficulty: 'easy',
  bugType: 'or_without_parentheses',
  status: 'draft',
  title: 'Teacher bonuses at the music school',
  prompt:
    'A music school pays a teacher a bonus of 10 for each lesson held at the weekend or in an evening slot, but only if the lesson took place. is_weekend, is_evening and took_place are 1 for yes and 0 for no. It wants the bonus per teacher. The AI wrote this query.',
  tables: [{ name: 'lessons', columns: ['lesson_id', 'teacher_id', 'is_weekend', 'is_evening', 'took_place'] }],
  aiQuery: `SELECT teacher_id,
       SUM(CASE WHEN is_weekend = 1
                  OR is_evening = 1
                 AND took_place = 1
                THEN 10 ELSE 0 END) AS bonus
FROM   lessons
GROUP BY teacher_id;`,
  options: [
    {
      id: 'a',
      text: 'SUM should be COUNT, since the bonus is paid once for each lesson.',
      sql: `SELECT teacher_id,
  COUNT(CASE WHEN is_weekend = 1 OR is_evening = 1 AND took_place = 1 THEN 10 ELSE 0 END) AS bonus
FROM lessons GROUP BY teacher_id;`,
    },
    {
      id: 'b',
      text: 'AND binds before OR, so a cancelled weekend lesson still earns a bonus.',
      correct: true,
    },
    {
      id: 'c',
      text: 'ELSE 0 should be ELSE NULL, or lessons with no bonus pull the total down.',
      sql: `SELECT teacher_id,
  SUM(CASE WHEN is_weekend = 1 OR is_evening = 1 AND took_place = 1 THEN 10 ELSE NULL END) AS bonus
FROM lessons GROUP BY teacher_id;`,
    },
    {
      id: 'd',
      text: 'A lesson that is both at the weekend and in the evening is paid twice.',
    },
  ],
  explanation:
    'Inside the CASE, SQL reads A OR B AND C as A OR (B AND C). The took_place check only applies to evening lessons, so a weekend lesson that was cancelled still adds 10. Wrapping the two slot checks in parentheses, (is_weekend = 1 OR is_evening = 1) AND took_place = 1, applies the check to both.',
  fixedQuery: `SELECT teacher_id,
       SUM(CASE WHEN (is_weekend = 1 OR is_evening = 1)
                 AND took_place = 1
                THEN 10 ELSE 0 END) AS bonus
FROM   lessons
GROUP BY teacher_id;`,
  whyAi:
    'Models write the conditions in the order the request states them: weekend or evening, then took place. Split over lines inside a CASE, the conditions look grouped by the layout, but SQL ignores line breaks and groups by AND first.',
  setup: `CREATE TABLE lessons (lesson_id INTEGER, teacher_id INTEGER, is_weekend INTEGER, is_evening INTEGER, took_place INTEGER);
INSERT INTO lessons VALUES
  (1, 1, 1, 0, 1),
  (2, 1, 1, 0, 0),
  (3, 1, 0, 1, 1),
  (4, 1, 0, 0, 1),
  (5, 2, 0, 1, 0),
  (6, 2, 1, 1, 1),
  (7, 2, 0, 0, 1),
  (8, 3, 1, 0, 0),
  (9, 3, 0, 0, 1);`,
  expected: {
    rows: [
      [1, 20],
      [2, 10],
      [3, 0],
    ],
  },
}

export default puzzle
