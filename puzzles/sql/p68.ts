import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 68,
  publishDate: '2027-03-09',
  difficulty: 'medium',
  bugType: 'null_not_equal',
  status: 'draft',
  title: 'Eye test reminders by channel',
  prompt:
    "An optician sends every patient one eye test reminder. Patients who chose email get an email, and everyone else gets a letter. contact_pref is 'email' or 'letter', and it is NULL for patients who have not chosen. The optician wants the number of emails and the number of letters to send. The AI wrote this query.",
  tables: [{ name: 'patients', columns: ['patient_id', 'last_test_on', 'contact_pref'] }],
  aiQuery: `SELECT CASE WHEN contact_pref <> 'email' THEN 'letter'
            ELSE 'email'
       END AS send_by,
       COUNT(*) AS reminders
FROM   patients
GROUP BY send_by;`,
  options: [
    {
      id: 'a',
      text: 'COUNT(*) should be COUNT(contact_pref), so only real choices are counted.',
      sql: `SELECT CASE WHEN contact_pref <> 'email' THEN 'letter' ELSE 'email' END AS send_by,
  COUNT(contact_pref) AS reminders
FROM patients GROUP BY send_by;`,
    },
    {
      id: 'b',
      text: 'When contact_pref is NULL, <> is not true, so the patient lands in email.',
      correct: true,
    },
    {
      id: 'c',
      text: 'It must group by contact_pref, since send_by is not a column in the table.',
      sql: `SELECT CASE WHEN contact_pref <> 'email' THEN 'letter' ELSE 'email' END AS send_by,
  COUNT(*) AS reminders
FROM patients GROUP BY contact_pref;`,
    },
    {
      id: 'd',
      text: 'Nothing. Anyone whose choice is not email is counted as a letter to send.',
    },
  ],
  explanation:
    "For a patient who has not chosen, contact_pref is NULL, and NULL <> 'email' is unknown, not true. The WHEN branch is skipped and ELSE labels the patient as email. The email count is too high and the letter count is too low. Testing for contact_pref = 'email' first and leaving everyone else to ELSE puts those patients with the letters.",
  fixedQuery: `SELECT CASE WHEN contact_pref = 'email' THEN 'email'
            ELSE 'letter'
       END AS send_by,
       COUNT(*) AS reminders
FROM   patients
GROUP BY send_by;`,
  whyAi:
    'With only two labels, testing for "not email" and testing for "email" look like the same rule written two ways. Models swap one for the other freely, but a NULL fails both tests and always goes to ELSE.',
  setup: `CREATE TABLE patients (patient_id INTEGER, last_test_on TEXT, contact_pref TEXT);
INSERT INTO patients VALUES
  (1, '2025-02-11', 'email'),
  (2, '2025-02-19', 'letter'),
  (3, '2025-03-03', NULL),
  (4, '2025-01-27', 'email'),
  (5, '2025-03-05', NULL),
  (6, '2025-02-24', 'letter'),
  (7, '2025-01-15', 'email'),
  (8, '2025-02-06', NULL);`,
  expected: {
    rows: [
      ['email', 3],
      ['letter', 5],
    ],
  },
}

export default puzzle
