import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { cleanProps, EVENT_NAMES } from '@/lib/analytics/events'
import { recordPlayDay } from '@/lib/analytics/playDays'

function store(): Storage {
  const data = new Map<string, string>()
  return { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) } as unknown as Storage
}

describe('play days', () => {
  it('counts a player once a day and notices a return', () => {
    const s = store()
    expect(recordPlayDay('2027-01-01', s)).toEqual({ day: '2027-01-01', first_day: '2027-01-01', play_day: 1, back_in_week: false })
    expect(recordPlayDay('2027-01-01', s)).toBeNull()
    expect(recordPlayDay('2027-01-04', s)).toEqual({ day: '2027-01-04', first_day: '2027-01-01', play_day: 2, back_in_week: true })
    expect(recordPlayDay('2027-01-03', s)).toBeNull()
    expect(recordPlayDay('2027-01-05', s)?.play_day).toBe(3)
  })
  it('7 days after the first day is a return in the week, 8 is not', () => {
    const a = store(), b = store()
    recordPlayDay('2027-01-30', a)
    recordPlayDay('2027-01-30', b)
    expect(recordPlayDay('2027-02-06', a)?.back_in_week).toBe(true)
    expect(recordPlayDay('2027-02-07', b)?.back_in_week).toBe(false)
  })
  it('never breaks play when storage is blocked or damaged', () => {
    const blocked = { getItem: () => { throw new Error('no') } } as unknown as Storage
    expect(recordPlayDay('2027-01-01', blocked)).toBeNull()
    expect(recordPlayDay('2027-01-01', null)).toBeNull()
    const s = store()
    s.setItem('datiz_play_days_v1', '{"first":"x"}')
    expect(recordPlayDay('2027-01-01', s)?.play_day).toBe(1)
  })
  it('everything sent with an answer survives the server clean up', () => {
    const props = { puzzle: 1, correct: true, late: false, signed_in: false, seconds: 9, ...recordPlayDay('2027-01-01', store())! }
    expect(cleanProps(props)).toEqual(props)
  })
})

describe('docs/METRICS.md', () => {
  const doc = readFileSync('docs/METRICS.md', 'utf8')
  const queries = [...doc.matchAll(/```sql\n([\s\S]*?)```/g)].map(m => m[1])
  it('only reads', () => {
    expect(queries.length).toBeGreaterThanOrEqual(5)
    for (const q of queries) {
      expect(q.replace(/^--.*\n/gm, '').trim()).toMatch(/^(select|with)\b/i)
      expect(q).not.toMatch(/\b(insert|update|delete|drop|alter|truncate|create|grant)\b/i)
    }
  })
  it('uses event names the site really sends', () => {
    const used = [...doc.matchAll(/name = '([a-z_]+)'/g)].map(m => m[1])
    expect(used.length).toBeGreaterThan(0)
    for (const n of used) expect(EVENT_NAMES as readonly string[]).toContain(n)
  })
})
