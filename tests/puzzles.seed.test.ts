import { readFileSync, writeFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { SQL_PUZZLES } from '@/puzzles/sql'
import { seedSql } from '../scripts/puzzles/seedSql'

const FILE = new URL('../supabase/migrations/008_puzzle_seed.sql', import.meta.url)

describe('puzzle seed migration', () => {
  const sql = seedSql(SQL_PUZZLES)
  if (process.env.UPDATE_PUZZLE_SEED === '1') writeFileSync(FILE, sql)

  it('matches the puzzles in the repo (run npm run puzzles:sql to refresh)', () => {
    expect(readFileSync(FILE, 'utf8')).toBe(sql)
  })

  it('seeds every puzzle as a draft', () => {
    expect(SQL_PUZZLES.every(p => p.status === 'draft')).toBe(true)
    expect(sql.split('VALUES')[1]).not.toMatch(/'approved'/)
  })

  it('puzzle index lists every puzzle file', () => {
    const files = Object.keys(import.meta.glob('../puzzles/sql/p*.ts'))
    expect(SQL_PUZZLES.length).toBe(files.length)
  })
})
