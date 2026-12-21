import { describe, expect, it } from 'vitest'
import { DatabaseSync } from 'node:sqlite'
import { FIRST_CHALLENGE, checkFirstChallenge } from '@/lib/firstChallenge'

describe('first challenge', () => {
  it('accepts only the filtered denominator answer', () => {
    expect(checkFirstChallenge('b')).toBe(true)
    for (const id of ['a', 'c', 'd', '', 'B', 'x']) expect(checkFirstChallenge(id)).toBe(false)
  })

  it('has four options with unique ids', () => {
    const ids = FIRST_CHALLENGE.options.map(o => o.id)
    expect(new Set(ids).size).toBe(4)
  })

  it('AI query shows 100 for every store; the fix gives the real rates', () => {
    const db = new DatabaseSync(':memory:')
    db.exec(`CREATE TABLE orders (order_id INTEGER, store_id INTEGER, order_date TEXT, status TEXT);
      INSERT INTO orders VALUES
        (1, 1, '2026-11-03', 'completed'), (2, 1, '2026-11-10', 'refunded'),
        (3, 1, '2026-11-30', 'completed'), (4, 1, '2026-11-30', 'completed'),
        (5, 2, '2026-11-05', 'completed'), (6, 2, '2026-12-01', 'refunded'),
        (7, 3, '2026-11-12', 'refunded'), (8, 3, '2026-10-31', 'completed');`)
    const run = (sql: string) =>
      (db.prepare(sql.replace(/;\s*$/, '') + ' ORDER BY store_id').all() as { store_id: number; refund_rate: number }[])
        .map(r => [r.store_id, r.refund_rate])
    const sql = (q: string) => q.replace('GROUP BY store_id;', 'GROUP BY store_id')
    expect(run(sql(FIRST_CHALLENGE.aiQuery))).toEqual([[1, 100], [3, 100]])
    expect(run(sql(FIRST_CHALLENGE.fixedQuery))).toEqual([[1, 25], [2, 0], [3, 100]])
    db.close()
  })

  it('uses a bug type no daily puzzle uses', () => {
    const files = import.meta.glob<{ default: { bugType: string } }>('../puzzles/sql/p*.ts', { eager: true })
    const types = Object.values(files).map(m => m.default.bugType)
    expect(types.length).toBeGreaterThanOrEqual(30)
    expect(types.some(t => /filter|denominator/.test(t))).toBe(false)
    expect(FIRST_CHALLENGE.aiQuery).not.toMatch(/\bOR\b/)
  })
})

describe('first challenge feedback', () => {
  it('explains every wrong option', () => {
    for (const o of FIRST_CHALLENGE.options) {
      if (checkFirstChallenge(o.id)) continue
      expect('why' in o && o.why, `option ${o.id} needs a why`).toBeTruthy()
    }
  })

  it('labels the sample as multiple choice', () => {
    expect(FIRST_CHALLENGE.format).toBe('Multiple choice')
  })
})
