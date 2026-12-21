import { describe, expect, it } from 'vitest'
import type { PuzzleSource } from '@/lib/puzzles/types'
import { verifyPuzzle, verifySet } from '../scripts/puzzles/verify'

// Every puzzle file in puzzles/sql. PUZZLE=7 runs one.
const files = import.meta.glob<{ default: PuzzleSource }>('../puzzles/sql/p*.ts', { eager: true })
const all = Object.values(files).map(m => m.default).sort((a, b) => a.number - b.number)
const only = process.env.PUZZLE ? Number(process.env.PUZZLE) : null
const puzzles = only ? all.filter(p => p.number === only) : all

describe('puzzles:verify', () => {
  it('finds puzzles', () => expect(puzzles.length).toBeGreaterThan(0))

  for (const p of puzzles) {
    it(`puzzle ${p.number}: AI query is wrong, fix is right, one option is right`, () => {
      const r = verifyPuzzle(p)
      expect(r.aiDiffers).toBe(true)
      expect(r.fixMatches).toBe(true)
      expect(r.matchingOptions).toHaveLength(1)
    })
  }

  it('set rules: unique numbers and dates, same bug type at least 10 days apart', () => {
    expect(verifySet(all)).toEqual([])
  })
})

describe('bug type spacing rule', () => {
  // Made-up puzzles far from the real set, so they never clash with real numbers or dates.
  const base = all.find(p => p.number === 1)!
  const at = (number: number, publishDate: string) => ({ ...base, number, publishDate, bugType: 'wrong_group_by_column' as const })

  it('rejects the same bug type less than 10 days apart', () => {
    expect(verifySet([...all, at(900, '2099-01-01'), at(901, '2099-01-02')])).toEqual([
      'bug type wrong_group_by_column repeats after 1 days (puzzles 900 and 901), minimum 10',
    ])
  })

  it('accepts it 10 days apart, and any number of uses in total', () => {
    expect(verifySet([...all, at(900, '2099-01-01'), at(901, '2099-01-11'), at(902, '2099-01-21')])).toEqual([])
  })
})
