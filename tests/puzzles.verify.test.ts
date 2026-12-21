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
  const base = all.find(p => p.number === 1)!
  const at = (number: number, publishDate: string, bugType = base.bugType) => ({ ...base, number, publishDate, bugType })

  it('rejects the same bug type less than 10 days apart', () => {
    const errors = verifySet([...all, at(31, '2027-01-31', 'wrong_group_by_column')])
    expect(errors).toEqual(['bug type wrong_group_by_column repeats after 1 days (puzzles 30 and 31), minimum 10'])
  })

  it('accepts it 10 days apart, and any number of uses in total', () => {
    const last = all.filter(p => p.bugType === 'wrong_group_by_column').at(-1)!
    expect(last.publishDate).toBe('2027-01-30')
    expect(verifySet([...all, at(31, '2027-02-09', 'wrong_group_by_column'), at(32, '2027-02-19', 'wrong_group_by_column')])).toEqual([])
  })
})
