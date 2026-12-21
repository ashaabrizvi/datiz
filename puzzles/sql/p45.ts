import type { PuzzleSource } from '@/lib/puzzles/types'

const puzzle: PuzzleSource = {
  number: 45,
  publishDate: '2027-02-15',
  difficulty: 'medium',
  bugType: 'left_join_made_inner',
  status: 'draft',
  title: 'Shelter animals and their adopters',
  prompt:
    "The animal shelter wants every animal listed with its adopter's name, leaving the adopter empty (NULL) for animals not adopted yet. Only adoptions with status 'completed' count; 'pending' and 'cancelled' rows are not adoptions. Each animal has at most one completed adoption. The AI wrote this query.",
  tables: [
    { name: 'animals', columns: ['animal_id', 'name', 'species'] },
    { name: 'adoptions', columns: ['adoption_id', 'animal_id', 'adopter_name', 'status'] },
  ],
  aiQuery: `SELECT an.animal_id,
       an.name,
       ad.adopter_name
FROM   animals an
LEFT JOIN adoptions ad ON ad.animal_id = an.animal_id
WHERE  ad.status = 'completed';`,
  options: [
    {
      id: 'a',
      text: 'WHERE also needs adopter_name IS NOT NULL, or cancelled rows repeat animals.',
      sql: `SELECT an.animal_id, an.name, ad.adopter_name
FROM animals an
LEFT JOIN adoptions ad ON ad.animal_id = an.animal_id
WHERE ad.status = 'completed' AND ad.adopter_name IS NOT NULL;`,
    },
    {
      id: 'b',
      text: 'adopter_name needs COALESCE, or animals with no adopter drop out of the output.',
      sql: `SELECT an.animal_id, an.name, COALESCE(ad.adopter_name, '') AS adopter_name
FROM animals an
LEFT JOIN adoptions ad ON ad.animal_id = an.animal_id
WHERE ad.status = 'completed';`,
    },
    {
      id: 'c',
      text: 'The status test in WHERE drops every animal that has no completed adoption.',
      correct: true,
    },
    {
      id: 'd',
      text: 'Nothing. The LEFT JOIN keeps every animal, and WHERE only picks the adoption.',
    },
  ],
  explanation:
    "WHERE runs after the join. An animal with no adoption rows gets a NULL status, and an animal with only pending or cancelled rows keeps those statuses. Neither passes status = 'completed', so both kinds of animal vanish and the LEFT JOIN behaves like an INNER JOIN. Moving the status test into the ON clause limits which adoption rows can match while keeping every animal.",
  fixedQuery: `SELECT an.animal_id,
       an.name,
       ad.adopter_name
FROM   animals an
LEFT JOIN adoptions ad
       ON  ad.animal_id = an.animal_id
      AND  ad.status = 'completed';`,
  whyAi:
    'Models treat every condition as a filter and put it in WHERE. They choose LEFT JOIN because the request says "every animal", but do not check that a WHERE test on the right table also rejects the NULL rows the LEFT JOIN added.',
  setup: `CREATE TABLE animals (animal_id INTEGER, name TEXT, species TEXT);
INSERT INTO animals VALUES
  (1, 'Biscuit', 'dog'),
  (2, 'Mochi', 'cat'),
  (3, 'Pepper', 'dog'),
  (4, 'Clover', 'rabbit'),
  (5, 'Juniper', 'cat');
CREATE TABLE adoptions (adoption_id INTEGER, animal_id INTEGER, adopter_name TEXT, status TEXT);
INSERT INTO adoptions VALUES
  (1, 1, 'Nadia', 'cancelled'),
  (2, 1, 'Owen', 'completed'),
  (3, 2, 'Farah', 'pending'),
  (4, 3, 'Theo', 'completed'),
  (5, 4, 'Ines', 'cancelled');`,
  expected: {
    rows: [
      [1, 'Biscuit', 'Owen'],
      [2, 'Mochi', null],
      [3, 'Pepper', 'Theo'],
      [4, 'Clover', null],
      [5, 'Juniper', null],
    ],
  },
}

export default puzzle
