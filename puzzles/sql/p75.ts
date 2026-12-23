import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 75,
  publishDate: '2027-03-16',
  difficulty: 'hard',
  bugType: 'join_fanout_double_count',
  status: 'draft',
  title: 'Berth income by type',
  prompt:
    'A marina wants total income from overnight stays for each berth type. The whole stay is charged at the nightly rate in force on the day the boat arrived. When a rate changes, up or down, a new row is added to berth_rates with the date it starts, and older rows are kept. The AI wrote this query.',
  tables: [
    { name: 'stays', columns: ['stay_id', 'berth_type', 'arrived_on', 'nights'] },
    { name: 'berth_rates', columns: ['berth_type', 'valid_from', 'nightly_rate'] },
  ],
  aiQuery: `SELECT s.berth_type,
       SUM(s.nights * r.nightly_rate) AS income
FROM   stays s
JOIN   berth_rates r
       ON  r.berth_type = s.berth_type
      AND  r.valid_from <= s.arrived_on
GROUP BY s.berth_type;`,
  options: [
    {
      id: 'a',
      text: 'Nights should be added up per berth type first, then multiplied by the rate.',
      sql: `WITH n AS (
  SELECT berth_type, SUM(nights) AS nights, MAX(arrived_on) AS arrived_on
  FROM stays GROUP BY berth_type
)
SELECT n.berth_type, SUM(n.nights * r.nightly_rate) AS income
FROM n JOIN berth_rates r ON r.berth_type = n.berth_type AND r.valid_from <= n.arrived_on
GROUP BY n.berth_type;`,
    },
    {
      id: 'b',
      text: 'Older rates have expired, so the join should use only the newest row per type.',
      sql: `SELECT s.berth_type, SUM(s.nights * r.nightly_rate) AS income
FROM stays s
JOIN berth_rates r ON r.berth_type = s.berth_type
 AND r.valid_from = (SELECT MAX(r2.valid_from) FROM berth_rates r2 WHERE r2.berth_type = s.berth_type)
GROUP BY s.berth_type;`,
    },
    {
      id: 'c',
      text: 'It should group by r.valid_from too, so stays at different rates are not mixed.',
      sql: `SELECT s.berth_type, SUM(s.nights * r.nightly_rate) AS income
FROM stays s
JOIN berth_rates r ON r.berth_type = s.berth_type AND r.valid_from <= s.arrived_on
GROUP BY s.berth_type, r.valid_from;`,
    },
    {
      id: 'd',
      text: 'A stay is charged at every rate started by arrival day, not just the latest.',
      correct: true,
    },
  ],
  explanation:
    'The condition r.valid_from <= s.arrived_on is true for the rate in force and for every older rate of that berth type. A stay after two rate changes matches three rows, so it is charged three times, once at each rate. Stays that arrived before the first change are fine, which makes the error easy to miss. Matching only the latest valid_from on or before arrival gives each stay one rate.',
  fixedQuery: `SELECT s.berth_type,
       SUM(s.nights * r.nightly_rate) AS income
FROM   stays s
JOIN   berth_rates r
       ON  r.berth_type = s.berth_type
      AND  r.valid_from = (
             SELECT MAX(r2.valid_from)
             FROM   berth_rates r2
             WHERE  r2.berth_type = s.berth_type
               AND  r2.valid_from <= s.arrived_on
           )
GROUP BY s.berth_type;`,
  whyAi:
    'Models translate "in force on the day" into "started on or before that day", which is only half of the rule. The join looks careful because it already compares dates, so they do not check how many rate rows each stay can match.',
  setup: `CREATE TABLE stays (stay_id INTEGER, berth_type TEXT, arrived_on TEXT, nights INTEGER);
CREATE TABLE berth_rates (berth_type TEXT, valid_from TEXT, nightly_rate INTEGER);
INSERT INTO stays VALUES
  (1, 'pontoon', '2026-03-10', 3),
  (2, 'pontoon', '2026-06-01', 2),
  (3, 'pontoon', '2026-10-12', 4),
  (4, 'swing', '2026-05-20', 5),
  (5, 'swing', '2026-08-02', 3);
INSERT INTO berth_rates VALUES
  ('pontoon', '2026-01-01', 30),
  ('pontoon', '2026-06-01', 40),
  ('pontoon', '2026-10-01', 25),
  ('swing', '2026-01-01', 15),
  ('swing', '2026-07-01', 20);`,
  expected: {
    rows: [['pontoon', 270], ['swing', 135]],
  },
}

export default puzzle
