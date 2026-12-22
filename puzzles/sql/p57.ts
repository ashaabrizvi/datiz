import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 57,
  publishDate: '2027-02-26',
  difficulty: 'hard',
  bugType: 'rank_vs_row_number',
  status: 'draft',
  title: 'Monthly care plan revenue',
  prompt:
    "A vet clinic wants this month's care plan revenue: the price of each pet's current tier, added up. The current tier is the pet's latest change. If two changes for a pet share the same changed_at, the one with the higher change_id is current. The AI wrote this query.",
  tables: [
    { name: 'plan_changes', columns: ['change_id', 'pet_id', 'changed_at', 'tier'] },
    { name: 'tiers', columns: ['tier', 'monthly_price'] },
  ],
  aiQuery: `WITH ranked AS (
  SELECT pet_id,
         tier,
         RANK() OVER (PARTITION BY pet_id
                      ORDER BY changed_at DESC) AS rnk
  FROM   plan_changes
)
SELECT SUM(t.monthly_price) AS monthly_revenue
FROM   ranked r
JOIN   tiers t ON t.tier = r.tier
WHERE  r.rnk = 1;`,
  options: [
    {
      id: 'a',
      text: 'DENSE_RANK() should replace RANK(), so the ranks have no gaps after a tie.',
      sql: `WITH ranked AS (
  SELECT pet_id, tier,
         DENSE_RANK() OVER (PARTITION BY pet_id ORDER BY changed_at DESC) AS rnk
  FROM plan_changes
)
SELECT SUM(t.monthly_price) AS monthly_revenue FROM ranked r
JOIN tiers t ON t.tier = r.tier
WHERE r.rnk = 1;`,
    },
    {
      id: 'b',
      text: 'SUM(DISTINCT t.monthly_price) is needed, so a repeated row is not added twice.',
      sql: `WITH ranked AS (
  SELECT pet_id, tier,
         RANK() OVER (PARTITION BY pet_id ORDER BY changed_at DESC) AS rnk
  FROM plan_changes
)
SELECT SUM(DISTINCT t.monthly_price) AS monthly_revenue FROM ranked r
JOIN tiers t ON t.tier = r.tier
WHERE r.rnk = 1;`,
    },
    {
      id: 'c',
      text: 'Nothing. rnk = 1 keeps only the newest change for each pet.',
    },
    {
      id: 'd',
      text: 'RANK() gives tied changes the same rank 1, so a pet can be billed twice.',
      correct: true,
    },
  ],
  explanation:
    'RANK() gives rows with the same changed_at the same rank. When a pet has two changes at the same time, both get rank 1, both survive the filter, and the join prices both tiers, so that pet is billed twice. ROW_NUMBER() always gives one row number 1 per pet, and ordering by change_id DESC after changed_at follows the tie rule.',
  fixedQuery: `WITH ranked AS (
  SELECT pet_id,
         tier,
         ROW_NUMBER() OVER (PARTITION BY pet_id
                            ORDER BY changed_at DESC, change_id DESC) AS rn
  FROM   plan_changes
)
SELECT SUM(t.monthly_price) AS monthly_revenue
FROM   ranked r
JOIN   tiers t ON t.tier = r.tier
WHERE  r.rn = 1;`,
  whyAi:
    'RANK() and ROW_NUMBER() give the same result whenever the sort values are unique, which is true in most examples. Models pick either one for "latest per group" and skip the tie rule, because nothing fails until two rows share a timestamp.',
  setup: `CREATE TABLE plan_changes (change_id INTEGER, pet_id INTEGER, changed_at TEXT, tier TEXT);
INSERT INTO plan_changes VALUES
  (1, 1, '2026-11-02 10:00', 'basic'),
  (2, 1, '2027-01-10 09:30', 'plus'),
  (3, 2, '2026-12-01 14:00', 'basic'),
  (4, 3, '2026-10-05 11:00', 'plus'),
  (5, 3, '2027-01-20 16:15', 'basic'),
  (6, 3, '2027-01-20 16:15', 'senior'),
  (7, 4, '2027-01-05 08:45', 'senior');
CREATE TABLE tiers (tier TEXT, monthly_price INTEGER);
INSERT INTO tiers VALUES
  ('basic', 20),
  ('plus', 35),
  ('senior', 50);`,
  expected: {
    rows: [[155]],
  },
}

export default puzzle
