import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 49,
  publishDate: '2027-02-18',
  difficulty: 'medium',
  bugType: 'not_in_with_nulls',
  status: 'draft',
  title: 'Free desks at the co-working space',
  prompt:
    'The co-working space wants the number of dedicated desks that are free right now. A desk is taken while a membership on it has no end_date. Hot-desk members have no fixed desk, so their desk_id is NULL. The AI wrote this query.',
  tables: [
    { name: 'desks', columns: ['desk_id', 'floor'] },
    { name: 'memberships', columns: ['membership_id', 'member_name', 'desk_id', 'end_date'] },
  ],
  aiQuery: `SELECT COUNT(*) AS free_desks
FROM   desks
WHERE  desk_id NOT IN (
  SELECT desk_id
  FROM   memberships
  WHERE  end_date IS NULL
);`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be COUNT(desk_id), since COUNT(*) skips rows that hold a NULL.',
      sql: `SELECT COUNT(desk_id) AS free_desks FROM desks
WHERE desk_id NOT IN (SELECT desk_id FROM memberships WHERE end_date IS NULL);`,
    },
    {
      id: 'b',
      text: 'The subquery needs DISTINCT, or a desk with two members is checked twice.',
      sql: `SELECT COUNT(*) AS free_desks FROM desks
WHERE desk_id NOT IN (SELECT DISTINCT desk_id FROM memberships WHERE end_date IS NULL);`,
    },
    {
      id: 'c',
      text: 'An active hot-desk row puts NULL in the list, so no desk can pass NOT IN.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. NOT IN removes every desk with an open membership, as asked.',
    },
  ],
  explanation:
    'desk_id NOT IN (list) is true only when the desk differs from every value in the list. An active hot-desk membership adds a NULL to the list, and desk_id <> NULL is unknown, so the test is never true and the count comes out as 0, which looks like a full house. NOT EXISTS with a correlated check, or adding desk_id IS NOT NULL to the subquery, counts the free desks correctly.',
  fixedQuery: `SELECT COUNT(*) AS free_desks
FROM   desks d
WHERE  NOT EXISTS (
  SELECT 1
  FROM   memberships m
  WHERE  m.desk_id = d.desk_id
    AND  m.end_date IS NULL
);`,
  whyAi:
    'NOT IN reads exactly like the request, "desks not in the taken list", so models reach for it first. The NULL comes from a different kind of member than the request is about, which makes it easy to forget it is in the list at all.',
  setup: `CREATE TABLE desks (desk_id INTEGER, floor INTEGER);
INSERT INTO desks VALUES
  (1, 1),
  (2, 1),
  (3, 1),
  (4, 2),
  (5, 2),
  (6, 2);
CREATE TABLE memberships (membership_id INTEGER, member_name TEXT, desk_id INTEGER, end_date TEXT);
INSERT INTO memberships VALUES
  (1, 'Ava', 1, NULL),
  (2, 'Ben', 2, '2026-11-30'),
  (3, 'Cleo', 2, NULL),
  (4, 'Dev', NULL, NULL),
  (5, 'Eli', 4, '2026-12-31'),
  (6, 'Faye', NULL, '2026-10-31'),
  (7, 'Gus', 5, NULL);`,
  expected: { rows: [[3]] },
}

export default puzzle
