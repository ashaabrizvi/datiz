import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 52,
  publishDate: '2027-02-21',
  difficulty: 'medium',
  bugType: 'order_by_ties_limit',
  status: 'draft',
  title: 'Runner-up bonus at the dry cleaner',
  prompt:
    'A dry cleaner pays a bonus for second place in garments pressed in January 2027. Second place means the second highest total, and every staff member with that total gets the bonus. The AI wrote this query.',
  tables: [{ name: 'pressings', columns: ['job_id', 'staff_id', 'pressed_on', 'garments'] }],
  aiQuery: `SELECT staff_id,
       SUM(garments) AS garments_pressed
FROM   pressings
WHERE  pressed_on >= '2027-01-01'
  AND  pressed_on <  '2027-02-01'
GROUP BY staff_id
ORDER BY garments_pressed DESC
LIMIT 1 OFFSET 1;`,
  options: [
    {
      id: 'a',
      text: 'Nothing. Sorting high to low and skipping one row gives second place.',
    },
    {
      id: 'b',
      text: 'It treats each row as a place, so ties at the top give the wrong staff.',
      correct: true,
    },
    {
      id: 'c',
      text: 'It should be OFFSET 2, since OFFSET counts the first row as row zero.',
      sql: `SELECT staff_id, SUM(garments) AS garments_pressed FROM pressings
WHERE pressed_on >= '2027-01-01' AND pressed_on < '2027-02-01'
GROUP BY staff_id
ORDER BY garments_pressed DESC
LIMIT 1 OFFSET 2;`,
    },
    {
      id: 'd',
      text: 'It should rank staff with RANK() and keep rank 2, so ties share a place.',
      sql: `WITH totals AS (
  SELECT staff_id, SUM(garments) AS garments_pressed FROM pressings
  WHERE pressed_on >= '2027-01-01' AND pressed_on < '2027-02-01'
  GROUP BY staff_id
), ranked AS (
  SELECT staff_id, garments_pressed, RANK() OVER (ORDER BY garments_pressed DESC) AS place FROM totals
)
SELECT staff_id, garments_pressed FROM ranked WHERE place = 2;`,
    },
  ],
  explanation:
    'Rows are not places. OFFSET 1 skips one row, not one total, so if two staff members share the highest total, the second row is the other one of them and a first place winner gets the bonus. LIMIT 1 also cuts anyone tied for second. DENSE_RANK() numbers distinct totals 1, 2, 3, so keeping place 2 returns everyone with the second highest total. RANK() would not work: after a tie for first it jumps from 1 to 3.',
  fixedQuery: `WITH totals AS (
  SELECT staff_id,
         SUM(garments) AS garments_pressed
  FROM   pressings
  WHERE  pressed_on >= '2027-01-01'
    AND  pressed_on <  '2027-02-01'
  GROUP BY staff_id
), ranked AS (
  SELECT staff_id,
         garments_pressed,
         DENSE_RANK() OVER (ORDER BY garments_pressed DESC) AS place
  FROM   totals
)
SELECT staff_id,
       garments_pressed
FROM   ranked
WHERE  place = 2;`,
  whyAi:
    'LIMIT 1 OFFSET 1 is the textbook answer to "second highest", so models write it by reflex. It treats rows as places, which only works when no two totals are equal.',
  setup: `CREATE TABLE pressings (job_id INTEGER, staff_id INTEGER, pressed_on TEXT, garments INTEGER);
INSERT INTO pressings VALUES
  (1, 1, '2027-01-04', 50),
  (2, 1, '2027-01-18', 70),
  (3, 2, '2027-01-06', 60),
  (4, 2, '2027-01-20', 60),
  (5, 3, '2027-01-08', 45),
  (6, 3, '2027-01-22', 50),
  (7, 4, '2027-01-11', 95),
  (8, 5, '2027-01-13', 60),
  (9, 5, '2026-12-28', 80);`,
  expected: {
    rows: [
      [3, 95],
      [4, 95],
    ],
  },
}

export default puzzle
