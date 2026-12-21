import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 42,
  publishDate: '2027-02-12',
  difficulty: 'medium',
  bugType: 'date_boundary_off_by_one',
  status: 'draft',
  title: 'Laundromat machines out on 10 December',
  prompt:
    'A laundromat wants the list of machines that were out of use on 10 Dec 2026. Each outage row has out_from and out_to, both plain dates with no time, and the machine was out of use on both of those days and every day between. The AI wrote this query.',
  tables: [{ name: 'machine_outages', columns: ['outage_id', 'machine_id', 'out_from', 'out_to'] }],
  aiQuery: `SELECT machine_id
FROM   machine_outages
WHERE  out_from <= '2026-12-10'
  AND  out_to   >  '2026-12-10';`,
  options: [
    {
      id: 'a',
      text: 'out_from should use <, since a machine that fails on the 10th ran that morning.',
      sql: `SELECT machine_id FROM machine_outages
WHERE out_from < '2026-12-10' AND out_to > '2026-12-10';`,
    },
    {
      id: 'b',
      text: 'Dates stored as text compare letter by letter, so they need converting first.',
    },
    {
      id: 'c',
      text: 'Nothing. It lists every machine whose outage covers 10 December.',
    },
    {
      id: 'd',
      text: 'out_to is the last day out of use, so > drops outages that end on the 10th.',
      correct: true,
    },
  ],
  explanation:
    "out_to is inclusive: it is the last day the machine was out of use. out_to > '2026-12-10' needs the outage to run on past the 10th, so any outage that ends on that day is missed. Use out_to >= '2026-12-10' so both ends count.",
  fixedQuery: `SELECT machine_id
FROM   machine_outages
WHERE  out_from <= '2026-12-10'
  AND  out_to   >= '2026-12-10';`,
  whyAi:
    'Models learn the half open pattern, start <= x AND end > x, from code where the end is exclusive. They apply it by habit without checking whether this table stores the last day itself.',
  setup: `CREATE TABLE machine_outages (outage_id INTEGER, machine_id INTEGER, out_from TEXT, out_to TEXT);
INSERT INTO machine_outages VALUES
  (1, 101, '2026-12-08', '2026-12-10'),
  (2, 102, '2026-12-10', '2026-12-12'),
  (3, 103, '2026-12-05', '2026-12-09'),
  (4, 104, '2026-12-09', '2026-12-15'),
  (5, 105, '2026-12-11', '2026-12-11'),
  (6, 106, '2026-12-10', '2026-12-10');`,
  expected: {
    rows: [[101], [102], [104], [106]],
  },
}

export default puzzle
