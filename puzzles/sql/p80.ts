import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 80,
  publishDate: '2027-03-21',
  difficulty: 'medium',
  bugType: 'timezone_cutoff',
  status: 'draft',
  title: 'Podcast downloads by day',
  prompt:
    'A podcast network in Mumbai wants its number of downloads for each Mumbai calendar day from 11 to 14 January 2027. Days with no downloads can be left out. downloaded_at_utc is stored in UTC, and Mumbai is 5 hours 30 minutes ahead of UTC. local_days has one row for each of those four days, with the UTC time it starts and the UTC time the next day starts. The AI wrote this query.',
  tables: [
    { name: 'downloads', columns: ['download_id', 'episode_id', 'downloaded_at_utc'] },
    { name: 'local_days', columns: ['local_day', 'starts_at_utc', 'next_starts_at_utc'] },
  ],
  aiQuery: `SELECT l.local_day,
       COUNT(*) AS downloads
FROM   downloads d
JOIN   local_days l
       ON l.local_day = SUBSTR(d.downloaded_at_utc, 1, 10)
GROUP BY l.local_day;`,
  options: [
    {
      id: 'a',
      text: 'The join matches on the UTC date, so late UTC downloads land on the wrong day.',
      correct: true,
    },
    {
      id: 'b',
      text: 'It should match on the date part of starts_at_utc, since both sides are in UTC.',
      sql: `SELECT l.local_day, COUNT(*) AS downloads
FROM downloads d
JOIN local_days l ON SUBSTR(l.starts_at_utc, 1, 10) = SUBSTR(d.downloaded_at_utc, 1, 10)
GROUP BY l.local_day;`,
    },
    {
      id: 'c',
      text: 'COUNT(*) should be COUNT(DISTINCT d.download_id), as the join repeats downloads.',
      sql: `SELECT l.local_day, COUNT(DISTINCT d.download_id) AS downloads
FROM downloads d
JOIN local_days l ON l.local_day = SUBSTR(d.downloaded_at_utc, 1, 10)
GROUP BY l.local_day;`,
    },
    {
      id: 'd',
      text: 'Nothing. Joining to local_days turns each UTC date into the right Mumbai day.',
    },
  ],
  explanation:
    'The first 10 characters of downloaded_at_utc are the UTC date. A Mumbai day starts at 18:30 UTC the evening before, so a download at 20:00 UTC already belongs to the next Mumbai day but is counted on the earlier one. Matching the UTC dates to local_day only looks like a conversion. Comparing the full timestamp with the start of the day and the start of the next day puts each download on its Mumbai day.',
  fixedQuery: `SELECT l.local_day,
       COUNT(*) AS downloads
FROM   downloads d
JOIN   local_days l
       ON  d.downloaded_at_utc >= l.starts_at_utc
      AND  d.downloaded_at_utc <  l.next_starts_at_utc
GROUP BY l.local_day;`,
  whyAi:
    'Models see a day column in one table and a timestamp in the other, and cut the timestamp down until the two match. The join runs and gives believable counts, so nothing shows that one side is a Mumbai date and the other a UTC date.',
  setup: `CREATE TABLE downloads (download_id INTEGER, episode_id INTEGER, downloaded_at_utc TEXT);
CREATE TABLE local_days (local_day TEXT, starts_at_utc TEXT, next_starts_at_utc TEXT);
INSERT INTO local_days VALUES
  ('2027-01-11', '2027-01-10 18:30:00', '2027-01-11 18:30:00'),
  ('2027-01-12', '2027-01-11 18:30:00', '2027-01-12 18:30:00'),
  ('2027-01-13', '2027-01-12 18:30:00', '2027-01-13 18:30:00'),
  ('2027-01-14', '2027-01-13 18:30:00', '2027-01-14 18:30:00');
INSERT INTO downloads VALUES
  (1, 7, '2027-01-10 18:45:00'),
  (2, 7, '2027-01-11 09:00:00'),
  (3, 8, '2027-01-11 19:00:00'),
  (4, 7, '2027-01-12 08:00:00'),
  (5, 8, '2027-01-12 20:15:00'),
  (6, 9, '2027-01-13 17:00:00'),
  (7, 9, '2027-01-13 18:30:00'),
  (8, 7, '2027-01-13 22:00:00'),
  (9, 8, '2027-01-14 10:00:00'),
  (10, 9, '2027-01-14 19:00:00');`,
  expected: {
    rows: [['2027-01-11', 2], ['2027-01-12', 2], ['2027-01-13', 2], ['2027-01-14', 3]],
  },
}

export default puzzle
