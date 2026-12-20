import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 27,
  publishDate: '2027-01-27',
  difficulty: 'hard',
  bugType: 'window_frame_default',
  status: 'draft',
  title: 'Latest ride next to every ride',
  prompt:
    "The bike rental team wants every ride listed with the member's most recent ride date beside it, to spot members who have gone quiet. The AI wrote this query.",
  tables: [{ name: 'rides', columns: ['ride_id', 'member_id', 'ride_date', 'minutes'] }],
  aiQuery: `SELECT ride_id,
       member_id,
       LAST_VALUE(ride_date) OVER (
         PARTITION BY member_id
         ORDER BY ride_date
       ) AS last_ride_date
FROM   rides;`,
  options: [
    {
      id: 'a',
      text: 'LAST_VALUE should be FIRST_VALUE, because ORDER BY sorts oldest first.',
      sql: `SELECT ride_id, member_id,
  FIRST_VALUE(ride_date) OVER (PARTITION BY member_id ORDER BY ride_date) AS last_ride_date
FROM rides;`,
    },
    {
      id: 'b',
      text: 'PARTITION BY should go, so the window can see every ride in the table.',
      sql: `SELECT ride_id, member_id,
  LAST_VALUE(ride_date) OVER (ORDER BY ride_date) AS last_ride_date
FROM rides;`,
    },
    {
      id: 'c',
      text: "The default frame stops at the current ride's date, so it returns that ride's own date.",
      correct: true,
    },
    {
      id: 'd',
      text: "Nothing. The partition holds all of the member's rides, so the last one is found.",
    },
  ],
  explanation:
    'With ORDER BY and no frame clause, the window frame runs from the start of the partition to the current row (plus any rows with the same ride_date). LAST_VALUE therefore returns the current ride\'s date, not the member\'s latest. Stating ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING makes the frame cover the whole partition.',
  fixedQuery: `SELECT ride_id,
       member_id,
       LAST_VALUE(ride_date) OVER (
         PARTITION BY member_id
         ORDER BY ride_date
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS last_ride_date
FROM   rides;`,
  whyAi:
    'Models treat PARTITION BY as "the group the function sees" and forget the frame. The default frame is rarely written out in examples, so it is easy to assume it spans the full partition.',
  setup: `CREATE TABLE rides (ride_id INTEGER, member_id INTEGER, ride_date TEXT, minutes INTEGER);
INSERT INTO rides VALUES
  (1, 101, '2026-11-02', 30),
  (2, 101, '2026-11-09', 45),
  (3, 101, '2026-11-20', 20),
  (4, 102, '2026-11-05', 60),
  (5, 102, '2026-11-06', 15),
  (6, 103, '2026-11-11', 40),
  (7, 101, '2026-11-15', 25);`,
  expected: {
    rows: [
      [1, 101, '2026-11-20'],
      [2, 101, '2026-11-20'],
      [3, 101, '2026-11-20'],
      [4, 102, '2026-11-06'],
      [5, 102, '2026-11-06'],
      [6, 103, '2026-11-11'],
      [7, 101, '2026-11-20'],
    ],
  },
}

export default puzzle
