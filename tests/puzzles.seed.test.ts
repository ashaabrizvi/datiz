import { readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SQL_PUZZLES } from '@/puzzles/sql'
import { seedSql } from '../scripts/puzzles/seedSql'

// One seed migration per batch of puzzles. A migration that is already applied to the live
// database never changes: new puzzles get a new file. Refresh with npm run puzzles:sql.
const SEEDS = [
  { file: '008_puzzle_seed.sql', from: 1, to: 30 },
  { file: '012_puzzle_seed_february.sql', from: 31, to: 58 },
  { file: '017_puzzle_seed_march.sql', from: 59, to: 90 },
]

describe('puzzle seed migrations', () => {
  for (const s of SEEDS) {
    const batch = SQL_PUZZLES.filter(p => p.number >= s.from && p.number <= s.to)
    const sql = seedSql(batch)
    const url = new URL(`../supabase/migrations/${s.file}`, import.meta.url)
    if (process.env.UPDATE_PUZZLE_SEED === '1' && batch.length) writeFileSync(url, sql)

    it(`${s.file} matches puzzles ${s.from} to ${s.to} in the repo`, () => {
      expect(batch.length).toBe(s.to - s.from + 1)
      expect(readFileSync(url, 'utf8')).toBe(sql)
    })
  }

  it('every puzzle belongs to exactly one seed', () => {
    for (const p of SQL_PUZZLES) expect(SEEDS.filter(s => p.number >= s.from && p.number <= s.to)).toHaveLength(1)
  })

  it('seeds every puzzle as a draft', () => {
    expect(SQL_PUZZLES.every(p => p.status === 'draft')).toBe(true)
    for (const s of SEEDS) expect(seedSql(SQL_PUZZLES.filter(p => p.number >= s.from && p.number <= s.to)).split('VALUES')[1] ?? '').not.toMatch(/'approved'/)
  })

  it('puzzle index lists every puzzle file', () => {
    const files = Object.keys(import.meta.glob('../puzzles/sql/p*.ts'))
    expect(SQL_PUZZLES.length).toBe(files.length)
  })
})
