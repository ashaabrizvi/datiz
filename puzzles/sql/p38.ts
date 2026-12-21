import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 38,
  publishDate: '2027-02-08',
  difficulty: 'easy',
  bugType: 'numbers_stored_as_text',
  status: 'draft',
  title: 'Largest fine per library member',
  prompt:
    "The library wants the largest single fine each member has been charged. The fines table was imported from a spreadsheet, so amount_cents is stored as text, for example '2500'. The AI wrote this query.",
  tables: [{ name: 'fines', columns: ['fine_id', 'member_id', 'issued_on', 'amount_cents'] }],
  aiQuery: `SELECT member_id,
       MAX(amount_cents) AS largest_fine
FROM   fines
GROUP BY member_id;`,
  options: [
    {
      id: 'a',
      text: 'The text needs TRIM() first, or stray spaces from the import upset MAX.',
      sql: `SELECT member_id, MAX(TRIM(amount_cents)) AS largest_fine FROM fines GROUP BY member_id;`,
    },
    {
      id: 'b',
      text: "MAX compares the text character by character, so '900' beats '1000'.",
      correct: true,
    },
    {
      id: 'c',
      text: 'It should be MAX(DISTINCT amount_cents), or repeated fines skew the result.',
      sql: `SELECT member_id, MAX(DISTINCT amount_cents) AS largest_fine FROM fines GROUP BY member_id;`,
    },
    {
      id: 'd',
      text: 'Nothing. One row per member with their biggest fine is what was asked.',
    },
  ],
  explanation:
    "amount_cents is text, so MAX sorts it like words in a dictionary: '9' comes after '1', so '900' wins over '1000'. A member whose fines have different numbers of digits can get the wrong maximum. Casting to a number, MAX(CAST(amount_cents AS INTEGER)), compares the values as amounts.",
  fixedQuery: `SELECT member_id,
       MAX(CAST(amount_cents AS INTEGER)) AS largest_fine
FROM   fines
GROUP BY member_id;`,
  whyAi:
    'A model sees a column named amount_cents and treats it as a number. It rarely checks the stored type, and the query reads exactly like the request, so nothing hints that MAX is comparing text.',
  setup: `CREATE TABLE fines (fine_id INTEGER, member_id INTEGER, issued_on TEXT, amount_cents TEXT);
INSERT INTO fines VALUES
  (1, 501, '2026-12-02', '450'),
  (2, 501, '2026-12-15', '1200'),
  (3, 502, '2026-12-03', '90'),
  (4, 502, '2026-12-20', '300'),
  (5, 503, '2026-12-05', '750'),
  (6, 504, '2026-12-08', '1500'),
  (7, 504, '2026-12-22', '200');`,
  expected: {
    rows: [
      [501, 1200],
      [502, 300],
      [503, 750],
      [504, 1500],
    ],
  },
}

export default puzzle
