import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 35,
  publishDate: '2027-02-04',
  difficulty: 'easy',
  bugType: 'like_wildcard_too_wide',
  status: 'draft',
  title: 'November attendance at Flow classes',
  prompt:
    "The yoga studio timetable has five classes: 'Flow Beginners', 'Flow Open', 'Slow Flow', 'Power Flow' and 'Yin'. The studio wants the total number of attendees in November 2026 across its Flow classes, meaning Flow Beginners and Flow Open. The AI wrote this query.",
  tables: [{ name: 'classes', columns: ['class_id', 'class_name', 'class_date', 'attendees'] }],
  aiQuery: `SELECT SUM(attendees) AS flow_attendees
FROM   classes
WHERE  class_name LIKE '%Flow%'
  AND  class_date >= '2026-11-01'
  AND  class_date <  '2026-12-01';`,
  options: [
    {
      id: 'a',
      text: "The pattern needs spaces, '% Flow %', so only the whole word Flow matches.",
      sql: `SELECT SUM(attendees) AS flow_attendees FROM classes
WHERE class_name LIKE '% Flow %' AND class_date >= '2026-11-01' AND class_date < '2026-12-01';`,
    },
    {
      id: 'b',
      text: 'The date conditions need parentheses, or LIKE is applied to only one of them.',
      sql: `SELECT SUM(attendees) AS flow_attendees FROM classes
WHERE class_name LIKE '%Flow%' AND (class_date >= '2026-11-01' AND class_date < '2026-12-01');`,
    },
    {
      id: 'c',
      text: 'The leading % lets the pattern match Slow Flow and Power Flow as well.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. A pattern is needed, since the two Flow classes have different names.',
    },
  ],
  explanation:
    "The % at the start of '%Flow%' matches any text before Flow, so 'Slow Flow' and 'Power Flow' pass the filter and their attendees are added to the total. Both Flow classes start with the word Flow, so LIKE 'Flow%' keeps them and nothing else.",
  fixedQuery: `SELECT SUM(attendees) AS flow_attendees
FROM   classes
WHERE  class_name LIKE 'Flow%'
  AND  class_date >= '2026-11-01'
  AND  class_date <  '2026-12-01';`,
  whyAi:
    "'%word%' is the most common LIKE pattern in examples, used as a general \"contains\" search. Models reach for it by habit without checking which other values in the column also contain the word.",
  setup: `CREATE TABLE classes (class_id INTEGER, class_name TEXT, class_date TEXT, attendees INTEGER);
INSERT INTO classes VALUES
  (1, 'Flow Beginners', '2026-11-03', 8),
  (2, 'Flow Open', '2026-11-10', 12),
  (3, 'Slow Flow', '2026-11-12', 6),
  (4, 'Power Flow', '2026-11-30', 10),
  (5, 'Yin', '2026-11-18', 5),
  (6, 'Flow Open', '2026-12-01', 9),
  (7, 'Flow Beginners', '2026-10-31', 7);`,
  expected: {
    rows: [[20]],
  },
}

export default puzzle
