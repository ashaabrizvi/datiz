import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { ARCHIVE_DAYS, addDays, inArchive } from '@/lib/puzzles/date'
import { loadResult, localStreak, saveResult } from '@/lib/puzzles/localStore'
import { shareText } from '@/lib/puzzles/share'
import type { AnswerResult } from '@/lib/puzzles/types'

describe('past puzzles', () => {
  const today = '2027-01-10'

  it('covers the 7 days before today, never today or later', () => {
    const open = Array.from({ length: 21 }, (_, i) => addDays(today, i - 10)).filter(d => inArchive(d, today))
    expect(open).toHaveLength(ARCHIVE_DAYS)
    expect(open[0]).toBe('2027-01-03')
    expect(open.at(-1)).toBe('2027-01-09')
  })

  it('a late answer is remembered but never changes the browser streak', () => {
    const data = new Map<string, string>()
    const s = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } as unknown as Storage
    const result = (number: number): AnswerResult => ({
      number, selected: 'a', correct: true, streak: null, alreadyAnswered: false, signedIn: false,
      correctOption: 'a', explanation: '', fixedQuery: '', whyAi: '',
    })
    saveResult({ date: today, seconds: 5, result: result(8), late: true }, s)
    expect(localStreak(today, s)).toBe(0)
    saveResult({ date: today, seconds: 5, result: result(10) }, s)
    expect(localStreak(today, s)).toBe(1)
    // Playing yesterday's puzzle late does not fill yesterday in.
    saveResult({ date: today, seconds: 5, result: result(9), late: true }, s)
    expect(localStreak(today, s)).toBe(1)
    expect(loadResult(9, s)?.result.correct).toBe(true)
  })

  it('shares a link to the past puzzle, not to today', () => {
    expect(shareText({ number: 9, correct: true, seconds: 5, streak: 0, siteUrl: 'https://x.test', path: '/puzzle/9' })).toBe('Datiz puzzle 9. Caught the AI bug in 5s.\nhttps://x.test/puzzle/9')
  })

  it('the database applies the same rule', () => {
    const sql = readFileSync('supabase/migrations/019_late_answers.sql', 'utf8')
    expect(sql).toContain("v_late := v_kind = 'puzzle' AND v_published IS DISTINCT FROM v_today")
    expect(sql).toContain('IF v_is_correct AND NOT v_late THEN')
    expect(sql).toContain('AND NOT a.is_late')
  })
})
