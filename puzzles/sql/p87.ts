import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 87,
  publishDate: '2027-03-28',
  difficulty: 'medium',
  bugType: 'union_vs_union_all',
  status: 'draft',
  title: 'Text message about new opening hours',
  prompt:
    'A lost property office will send one text about its new opening hours to each phone number that reported a lost item or handed one in during February 2027. A person can do both, and more than once. Every row has a phone number, always written in the same format. The office wants the list of numbers to text. The AI wrote this query.',
  tables: [
    { name: 'lost_reports', columns: ['report_id', 'phone', 'item', 'reported_on'] },
    { name: 'handed_in', columns: ['item_id', 'finder_phone', 'item', 'handed_in_on'] },
  ],
  aiQuery: `SELECT phone
FROM   lost_reports
WHERE  reported_on >= '2027-02-01'
  AND  reported_on <  '2027-03-01'
UNION ALL
SELECT finder_phone
FROM   handed_in
WHERE  handed_in_on >= '2027-02-01'
  AND  handed_in_on <  '2027-03-01';`,
  options: [
    {
      id: 'a',
      text: 'Each SELECT needs its own DISTINCT, so that every number is listed only once.',
      sql: `SELECT DISTINCT phone FROM lost_reports
WHERE reported_on >= '2027-02-01' AND reported_on < '2027-03-01'
UNION ALL
SELECT DISTINCT finder_phone FROM handed_in
WHERE handed_in_on >= '2027-02-01' AND handed_in_on < '2027-03-01';`,
    },
    {
      id: 'b',
      text: 'It should join the tables on phone, so a number found in both gives one row.',
      sql: `SELECT DISTINCT r.phone FROM lost_reports r
JOIN handed_in h ON h.finder_phone = r.phone
WHERE reported_on >= '2027-02-01' AND reported_on < '2027-03-01'
  AND handed_in_on >= '2027-02-01' AND handed_in_on < '2027-03-01';`,
    },
    {
      id: 'c',
      text: 'finder_phone needs the alias phone, or UNION ALL treats it as another column.',
      sql: `SELECT phone
FROM   lost_reports
WHERE  reported_on >= '2027-02-01'
  AND  reported_on <  '2027-03-01'
UNION ALL
SELECT finder_phone AS phone
FROM   handed_in
WHERE  handed_in_on >= '2027-02-01'
  AND  handed_in_on <  '2027-03-01';`,
    },
    {
      id: 'd',
      text: 'UNION ALL keeps every row, so a number logged twice is listed twice.',
      correct: true,
    },
  ],
  explanation:
    'UNION ALL stacks the two lists and keeps every row. Someone who reported two lost items, or who reported one item and handed in another, is on the list more than once and would get more than one text. UNION removes repeats within each list and across both, so each number appears once.',
  fixedQuery: `SELECT phone
FROM   lost_reports
WHERE  reported_on >= '2027-02-01'
  AND  reported_on <  '2027-03-01'
UNION
SELECT finder_phone
FROM   handed_in
WHERE  handed_in_on >= '2027-02-01'
  AND  handed_in_on <  '2027-03-01';`,
  whyAi:
    'Models are often told that UNION ALL is faster and safer because it never drops rows. That is good advice when every row is a separate event to count. It is the wrong habit when the result is a contact list and each person should appear once.',
  setup: `CREATE TABLE lost_reports (report_id INTEGER, phone TEXT, item TEXT, reported_on TEXT);
INSERT INTO lost_reports VALUES
  (1, '555-0101', 'umbrella', '2027-02-02'),
  (2, '555-0101', 'glove', '2027-02-09'),
  (3, '555-0102', 'scarf', '2027-02-12'),
  (4, '555-0103', 'bag', '2027-02-20'),
  (5, '555-0104', 'hat', '2027-01-30');
CREATE TABLE handed_in (item_id INTEGER, finder_phone TEXT, item TEXT, handed_in_on TEXT);
INSERT INTO handed_in VALUES
  (1, '555-0102', 'keys', '2027-02-14'),
  (2, '555-0105', 'umbrella', '2027-02-16'),
  (3, '555-0106', 'book', '2027-03-01');`,
  expected: {
    rows: [
      ['555-0101'],
      ['555-0102'],
      ['555-0103'],
      ['555-0105'],
    ],
  },
}

export default puzzle
