import { readFileSync, writeFileSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'
import { describe, expect, it } from 'vitest'
import { PRACTICE, type PracticeQuestion } from '@/puzzles/practice'
import { hintWords, practiceFirst, PRACTICE_TRACKS, practiceState } from '@/lib/practice'
import { practiceSql } from '../scripts/puzzles/practiceSql'

const FILE = new URL('../supabase/migrations/021_practice_fixes.sql', import.meta.url)
if (process.env.UPDATE_PUZZLE_SEED === '1') writeFileSync(FILE, practiceSql(PRACTICE))

/** The rows an option gives, or null when the database refuses it. */
function run(q: PracticeQuestion, option: string): unknown[][] | null {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(q.proof!.setup)
    const sql = q.code ? q.code.replace('____', option) : option
    if (q.proof!.then) db.exec(sql)
    // The limit ends a recursive query that would never stop.
    const read = q.proof!.then ?? (/^WITH RECURSIVE/.test(sql) ? `${sql} LIMIT 50` : sql)
    return db.prepare(read).all().map(r => Object.values(r as object))
  } catch {
    return null
  } finally {
    db.close()
  }
}

describe('practice questions', () => {
  for (const q of PRACTICE.filter(q => q.proof)) {
    it(`${q.title}: only the marked option gives the right rows`, () => {
      const right = q.options.map((o, i) => (JSON.stringify(run(q, o)) === JSON.stringify(q.proof!.expected) ? i : -1)).filter(i => i >= 0)
      expect(right).toEqual([q.answer])
    })
  }

  it('Top N: the query it calls right gives the right rows', () => {
    const q = PRACTICE.find(p => p.title === 'Top N by Revenue')!
    const db = new DatabaseSync(':memory:')
    db.exec(`CREATE TABLE sales (user_id INTEGER, order_date TEXT, revenue INTEGER);
      INSERT INTO sales VALUES (1, '2026-03-01', 10), (1, '2026-03-31', 15), (2, '2026-03-05', 40), (3, '2026-03-09', 5), (4, '2026-03-10', 30), (5, '2026-02-28', 900), (5, '2026-04-01', 900);`)
    expect(db.prepare(q.code!).all().map(r => Object.values(r as object))).toEqual([[2, 40], [4, 30], [1, 25]])
  })

  it('there are 26, with unique titles and four different options each', () => {
    expect(PRACTICE).toHaveLength(26)
    expect(new Set(PRACTICE.map(p => p.title)).size).toBe(26)
    for (const p of PRACTICE) expect(new Set(p.options).size, p.title).toBe(4)
  })

  it('the right answer is spread over A to D, and is not usually the longest', () => {
    for (const i of [0, 1, 2, 3]) expect(PRACTICE.filter(p => p.answer === i).length).toBeGreaterThanOrEqual(5)
    const longest = PRACTICE.filter(p => p.options.every((o, i) => i === p.answer || o.length < p.options[p.answer].length))
    expect(longest.length).toBeLessThanOrEqual(10)
  })

  it('the code and the hint never show the answer', () => {
    for (const p of PRACTICE) {
      expect(p.code ?? '', p.title).not.toContain(p.options[p.answer])
      for (const t of p.tags) {
        const word = t.replace(/-/g, ' ').toLowerCase()
        const inRight = p.options[p.answer].toLowerCase().includes(word)
        const inWrong = p.options.some((o, i) => i !== p.answer && o.toLowerCase().includes(word))
        expect(inRight && !inWrong, `${p.title}: ${t}`).toBe(false)
      }
    }
  })

  it('explanations never name an option by its letter, and nothing has an em dash', () => {
    for (const p of PRACTICE) {
      expect(p.explanation, p.title).not.toMatch(/\b[Oo]ption [A-D]\b/)
      expect(JSON.stringify(p), p.title).not.toContain('\u2014')
    }
  })

  it('migration 021 matches the questions in the repo', () => {
    expect(readFileSync(FILE, 'utf8')).toBe(practiceSql(PRACTICE))
  })
})

describe('what Practice shows', () => {
  const q = [
    { id: 'h', difficulty: 'hard', title: 'A' },
    { id: 'e2', difficulty: 'easy', title: 'C' },
    { id: 'm', difficulty: 'medium', title: 'A' },
    { id: 'e1', difficulty: 'easy', title: 'B' },
  ]
  const ans = (id: string, ok: boolean) => ({ challenge_id: id, is_correct: ok })

  it('only SQL is open, and there are 10 SQL questions', () => {
    expect(PRACTICE_TRACKS).toEqual(['sql'])
    expect(PRACTICE.filter(p => PRACTICE_TRACKS.includes(p.track))).toHaveLength(10)
  })

  it('starts with the easy ones and skips answered ones', () => {
    expect(practiceState(q, []).next?.id).toBe('e1')
    expect(practiceState(q, [ans('e1', false)]).next?.id).toBe('e2')
    expect(practiceState(q, [ans('e1', true), ans('e2', true)]).next?.id).toBe('m')
  })

  it('ends with a score, and ignores answers to anything else', () => {
    const all = [ans('h', true), ans('e1', false), ans('e2', true), ans('m', true), ans('daily', true)]
    expect(practiceState(q, all)).toEqual({ next: null, total: 4, answered: 4, right: 3 })
    expect(practiceState([], all)).toEqual({ next: null, total: 0, answered: 0, right: 0 })
  })

  it('hints read as English', () => {
    expect(hintWords(['recursive', 'cte', 'hierarchies'])).toBe('recursion, CTEs and hierarchies')
    expect(hintWords(['cte'])).toBe('CTEs')
    expect(hintWords(['filters', 'totals'])).toBe('filters and totals')
  })

  it('buttons point to Practice until the first daily puzzle', () => {
    expect(practiceFirst('2026-12-31')).toBe(true)
    expect(practiceFirst('2027-01-01')).toBe(false)
  })
})
