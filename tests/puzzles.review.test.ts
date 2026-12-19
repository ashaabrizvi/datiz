import { readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SQL_PUZZLES } from '@/puzzles/sql'
import { reviewDoc } from '../scripts/puzzles/reviewDoc'

const FILE = new URL('../docs/PUZZLE_REVIEW.md', import.meta.url)

describe('puzzle review packet', () => {
  const doc = reviewDoc(SQL_PUZZLES)
  if (process.env.UPDATE_PUZZLE_REVIEW === '1') writeFileSync(FILE, doc)

  it('matches the puzzles in the repo (run npm run puzzles:review to refresh)', () => {
    expect(readFileSync(FILE, 'utf8')).toBe(doc)
  })

  it('has no em or en dashes', () => {
    expect(doc).not.toMatch(/[\u2013\u2014]/)
  })
})
