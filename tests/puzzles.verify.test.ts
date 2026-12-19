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

  it('set rules: unique numbers and dates, each bug type at most twice', () => {
    expect(verifySet(all)).toEqual([])
  })
})
