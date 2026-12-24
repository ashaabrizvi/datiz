import { describe, expect, it } from 'vitest'
import { addDays, isAnswerPublic, localDate, servableUntil } from '@/lib/puzzles/date'
import { BUG_TOPICS, answerDescription } from '@/lib/puzzles/topics'
import { BUG_TYPES } from '@/lib/puzzles/types'
import { SQL_PUZZLES } from '@/puzzles/sql'

describe('public answer pages', () => {
  it('an answer is public from 12:00 UTC the day after, and not a second before', () => {
    expect(isAnswerPublic('2027-01-09', new Date('2027-01-10T11:59:59Z'))).toBe(false)
    expect(isAnswerPublic('2027-01-09', new Date('2027-01-10T12:00:00Z'))).toBe(true)
  })

  it('is never public while the puzzle is still today or later for anyone', () => {
    const zones = ['Etc/GMT+12', 'Pacific/Honolulu', 'America/Los_Angeles', 'UTC', 'Asia/Kolkata', 'Pacific/Kiritimati']
    for (let h = 0; h < 72; h++) {
      const now = new Date(Date.UTC(2027, 0, 9, h, 30))
      for (let d = -2; d <= 4; d++) {
        const date = addDays('2027-01-09', d)
        if (!isAnswerPublic(date, now)) continue
        for (const z of zones) {
          expect(date < localDate(now, z)).toBe(true)
          expect(date < servableUntil(now, z)).toBe(true)
        }
      }
    }
  })

  it('every bug type has its own topic, short enough for a search title', () => {
    const topics = BUG_TYPES.map(t => BUG_TOPICS[t])
    expect(new Set(topics).size).toBe(BUG_TYPES.length)
    for (const t of topics) expect(`${t}: SQL puzzle 100 | Datiz`.length).toBeLessThanOrEqual(65)
  })

  it('every search description is unique, names the bug and is not cut off', () => {
    expect(new Set(SQL_PUZZLES.map(p => answerDescription(p))).size).toBe(SQL_PUZZLES.length)
    for (const p of SQL_PUZZLES) {
      const s = answerDescription(p)
      expect(s.length, `puzzle ${p.number}`).toBeLessThanOrEqual(155)
      expect(s.length, `puzzle ${p.number}`).toBeGreaterThanOrEqual(80)
      expect(s, `puzzle ${p.number}`).toContain(p.options.find(o => o.correct)!.text)
    }
  })
})
