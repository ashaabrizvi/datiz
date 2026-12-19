// Dev only. Proves each puzzle with Node's built in SQLite. Never import this from app code:
// node:sqlite does not exist on Cloudflare Workers.
import { DatabaseSync } from 'node:sqlite'
import { BUG_TYPES, OPTION_IDS, type Cell, type PuzzleSource } from '../../lib/puzzles/types'

type Rows = Cell[][]

function run(setup: string, sql: string): Rows {
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(setup)
    const stmt = db.prepare(sql.trim().replace(/;\s*$/, ''))
    stmt.setReturnArrays?.(true)
    const out = stmt.all() as unknown[]
    return out.map(r => (Array.isArray(r) ? r : Object.values(r as object)) as Cell[])
  } finally {
    db.close()
  }
}

function norm(rows: Rows, ordered: boolean): string {
  const cells = rows.map(r => r.map(v => (typeof v === 'number' ? Number(v.toFixed(6)) : typeof v === 'bigint' ? Number(v) : v)))
  const keyed = cells.map(r => JSON.stringify(r))
  if (!ordered) keyed.sort()
  return keyed.join('\n')
}

export interface PuzzleCheck {
  aiDiffers: boolean
  fixMatches: boolean
  matchingOptions: string[]
  errors: string[]
}

const EM_DASH = /\u2014/

/** Runs the three proofs for one puzzle. Throws with the puzzle number on any failure. */
export function verifyPuzzle(p: PuzzleSource): PuzzleCheck {
  const tag = `Puzzle ${p.number}`
  const errors: string[] = []
  const ordered = Boolean(p.expected.ordered)
  const expected = norm(p.expected.rows, ordered)

  const exec = (label: string, sql: string): string | null => {
    try {
      return norm(run(p.setup, sql), ordered)
    } catch (e) {
      errors.push(`${label} failed to run: ${e instanceof Error ? e.message : String(e)}`)
      return null
    }
  }

  // Shape checks.
  if (p.options.length !== 4) errors.push('needs exactly 4 options')
  if (p.options.map(o => o.id).join('') !== OPTION_IDS.join('')) errors.push('options must be a, b, c, d in order')
  const flagged = p.options.filter(o => o.correct)
  if (flagged.length !== 1) errors.push(`exactly one option must be marked correct, found ${flagged.length}`)
  if (flagged[0]?.sql) errors.push('the correct option must not carry sql; it uses fixedQuery')
  if (!BUG_TYPES.includes(p.bugType)) errors.push(`unknown bug type ${p.bugType}`)
  if (!/^\d{4}-\d{2}-\d{2}$/.test(p.publishDate)) errors.push('publishDate must be YYYY-MM-DD')
  if (p.status !== 'draft' && p.status !== 'approved') errors.push('bad status')
  const text = [p.title, p.prompt, p.aiQuery, p.explanation, p.fixedQuery, p.whyAi, ...p.options.map(o => o.text)].join('\n')
  if (EM_DASH.test(text)) errors.push('contains an em dash')

  // Displayed schema must match the sample tables.
  const db = new DatabaseSync(':memory:')
  try {
    db.exec(p.setup)
    for (const t of p.tables) {
      const cols = (db.prepare(`PRAGMA table_info(${t.name})`).all() as { name: string }[]).map(c => c.name)
      if (cols.join(',') !== t.columns.join(',')) errors.push(`table ${t.name} shows (${t.columns.join(', ')}) but sample has (${cols.join(', ')})`)
    }
  } catch (e) {
    errors.push(`setup failed: ${e instanceof Error ? e.message : String(e)}`)
  } finally {
    db.close()
  }

  // 1. The AI query runs and is wrong on the sample data.
  const ai = exec('AI query', p.aiQuery)
  const aiDiffers = ai !== null && ai !== expected
  if (ai !== null && !aiDiffers) errors.push('AI query returns the expected result, so there is no visible bug')

  // 2. The fixed query is right.
  const fix = exec('fixed query', p.fixedQuery)
  const fixMatches = fix === expected
  if (fix !== null && !fixMatches) errors.push(`fixed query does not return the expected result.\n  got:\n${fix}\n  expected:\n${expected}`)

  // 3. Exactly one option leads to the expected result, and it is the one marked correct.
  const matchingOptions: string[] = []
  for (const o of p.options) {
    const sql = o.correct ? p.fixedQuery : (o.sql ?? p.aiQuery)
    const got = exec(`option ${o.id}`, sql)
    if (got === expected) matchingOptions.push(o.id)
  }
  if (matchingOptions.length !== 1) errors.push(`exactly one option must give the expected result, got [${matchingOptions.join(', ')}]`)
  else if (matchingOptions[0] !== flagged[0]?.id) errors.push(`option ${matchingOptions[0]} gives the expected result but ${flagged[0]?.id} is marked correct`)

  if (errors.length) throw new Error(`${tag} failed verification:\n- ${errors.join('\n- ')}`)
  return { aiDiffers, fixMatches, matchingOptions, errors }
}

/** Checks that apply to the whole set. */
export function verifySet(puzzles: PuzzleSource[]): string[] {
  const errors: string[] = []
  const nums = puzzles.map(p => p.number)
  if (new Set(nums).size !== nums.length) errors.push('puzzle numbers are not unique')
  const dates = puzzles.map(p => p.publishDate)
  if (new Set(dates).size !== dates.length) errors.push('publish dates are not unique')
  const byType = new Map<string, number[]>()
  for (const p of puzzles) byType.set(p.bugType, [...(byType.get(p.bugType) ?? []), p.number])
  for (const [type, list] of byType) if (list.length > 2) errors.push(`bug type ${type} is used ${list.length} times (puzzles ${list.join(', ')}), max 2`)
  return errors
}
