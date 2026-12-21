import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 44,
  publishDate: '2027-02-14',
  difficulty: 'easy',
  bugType: 'integer_division',
  status: 'draft',
  title: 'Price per player at the escape room',
  prompt:
    'An escape room wants every booking listed with the price each player paid, in dollars rounded to 2 decimals. price is the whole booking price in whole dollars, and players is the group size. Every booking has at least one player. The AI wrote this query.',
  tables: [{ name: 'bookings', columns: ['booking_id', 'room', 'booked_on', 'players', 'price'] }],
  aiQuery: `SELECT booking_id,
       room,
       ROUND(price / players * 1.0, 2) AS price_per_player
FROM   bookings;`,
  options: [
    {
      id: 'a',
      text: 'It needs NULLIF(players, 0), or a booking with no players stops the query.',
      sql: `SELECT booking_id, room, ROUND(price / NULLIF(players, 0) * 1.0, 2) AS price_per_player FROM bookings;`,
    },
    {
      id: 'b',
      text: 'price / players runs before * 1.0, so the cents are already gone.',
      correct: true,
    },
    {
      id: 'c',
      text: 'Nothing. The * 1.0 turns the result into a decimal before ROUND runs.',
    },
    {
      id: 'd',
      text: 'Prices are whole dollars, so ROUND(..., 2) should be ROUND(..., 0) instead.',
      sql: `SELECT booking_id, room, ROUND(price / players * 1.0, 0) AS price_per_player FROM bookings;`,
    },
  ],
  explanation:
    'SQL works left to right, so price / players runs first. Both are whole numbers, so that division throws away the cents, and * 1.0 only turns the cut down result into a decimal. A 50 dollar booking for 3 players shows 16 instead of 16.67. Putting the 1.0 before the division, price * 1.0 / players, keeps the decimals.',
  fixedQuery: `SELECT booking_id,
       room,
       ROUND(price * 1.0 / players, 2) AS price_per_player
FROM   bookings;`,
  whyAi:
    'Models often know that dividing two whole numbers drops the fraction and add * 1.0 to fix it. Tacked on at the end it reads as if it covers the whole expression, but the division has already run.',
  setup: `CREATE TABLE bookings (booking_id INTEGER, room TEXT, booked_on TEXT, players INTEGER, price INTEGER);
INSERT INTO bookings VALUES
  (1, 'Vault', '2026-12-03', 3, 100),
  (2, 'Lab', '2026-12-04', 4, 120),
  (3, 'Manor', '2026-12-05', 6, 140),
  (4, 'Vault', '2026-12-06', 2, 90),
  (5, 'Lab', '2026-12-07', 5, 110),
  (6, 'Manor', '2026-12-09', 3, 95);`,
  expected: {
    rows: [
      [1, 'Vault', 33.33],
      [2, 'Lab', 30],
      [3, 'Manor', 23.33],
      [4, 'Vault', 45],
      [5, 'Lab', 22],
      [6, 'Manor', 31.67],
    ],
  },
}

export default puzzle
