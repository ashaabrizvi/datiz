import { describe, expect, it } from 'vitest'
import { addDays, formatCountdown, isValidTimeZone, localDate, msUntilLocalMidnight, pickForDate, servableUntil } from '@/lib/puzzles/date'
import { answerPuzzle, grade, isServable, type AnswerDeps, type RecordOutcome } from '@/lib/puzzles/grade'
import { shareText } from '@/lib/puzzles/share'
import { loadResult, localStreak, localWins, saveResult } from '@/lib/puzzles/localStore'
import { toPublic, type AnswerResult, type OptionId, type StoredPuzzle } from '@/lib/puzzles/types'
import { SQL_PUZZLES } from '@/puzzles/sql'
import { verifyPuzzle } from '../scripts/puzzles/verify'

const P1 = SQL_PUZZLES[0]
const approved = (p: StoredPuzzle, publishDate: string): StoredPuzzle => ({ ...p, status: 'approved', publishDate })

class MemoryStorage {
  data = new Map<string, string>()
  getItem(k: string) { return this.data.get(k) ?? null }
  setItem(k: string, v: string) { this.data.set(k, v) }
  removeItem(k: string) { this.data.delete(k) }
  clear() { this.data.clear() }
  key() { return null }
  get length() { return this.data.size }
}

describe('date to puzzle mapping', () => {
  // 2026-12-19 23:30 UTC: already the 20th in Tokyo and Auckland, still the 19th in New York.
  const now = new Date('2026-12-19T23:30:00Z')

  it('uses the learner local date', () => {
    expect(localDate(now, 'UTC')).toBe('2026-12-19')
    expect(localDate(now, 'Asia/Tokyo')).toBe('2026-12-20')
    expect(localDate(now, 'America/New_York')).toBe('2026-12-19')
    expect(localDate(new Date('2026-12-20T03:00:00Z'), 'America/Los_Angeles')).toBe('2026-12-19')
  })

  it('falls back to UTC for unknown zones, like record_attempt', () => {
    expect(isValidTimeZone('Not/AZone')).toBe(false)
    expect(localDate(now, 'Not/AZone')).toBe('2026-12-19')
    expect(localDate(now, null)).toBe('2026-12-19')
  })

  it('never serves more than one day ahead of UTC', () => {
    expect(servableUntil(now, 'Pacific/Kiritimati')).toBe('2026-12-20')
    expect(servableUntil(new Date('2026-12-19T12:00:00Z'), 'Pacific/Kiritimati')).toBe('2026-12-20')
    expect(addDays('2026-12-31', 1)).toBe('2027-01-01')
  })

  it('picks today, or the latest earlier puzzle flagged as not today', () => {
    const list = [{ publishDate: '2026-12-18', n: 1 }, { publishDate: '2026-12-19', n: 2 }, { publishDate: '2026-12-20', n: 3 }]
    expect(pickForDate(list, localDate(now, 'Asia/Tokyo'))).toEqual({ puzzle: list[2], isToday: true })
    expect(pickForDate(list, localDate(now, 'America/New_York'))).toEqual({ puzzle: list[1], isToday: true })
    expect(pickForDate(list.slice(0, 2), '2026-12-20')).toEqual({ puzzle: list[1], isToday: false })
    expect(pickForDate(list, '2026-12-01')).toBeNull()
  })

  it('counts down to the next local midnight', () => {
    expect(msUntilLocalMidnight(new Date(2026, 11, 19, 23, 59, 0))).toBe(60_000)
    expect(formatCountdown(3_723_000)).toBe('1:02:03')
  })
})

describe('serving rules', () => {
  const now = new Date('2026-12-19T12:00:00Z')
  it('serves only approved puzzles whose date has come', () => {
    expect(isServable(approved(P1, '2026-12-19'), now, 'UTC')).toBe(true)
    expect(isServable({ ...P1, status: 'draft', publishDate: '2026-12-01' }, now, 'UTC')).toBe(false)
    expect(isServable(approved(P1, '2026-12-20'), now, 'UTC')).toBe(false)
    expect(isServable(approved(P1, '2026-12-20'), now, 'Pacific/Auckland')).toBe(true)
    expect(isServable(approved(P1, '2026-12-21'), now, 'Pacific/Kiritimati')).toBe(false)
  })

  it('keeps the answer out of the public shape', () => {
    const pub = JSON.stringify(toPublic(P1))
    expect(pub).not.toMatch(/correct|explanation|fixedQuery|whyAi|bugType|setup|expected/)
    expect(pub).not.toContain(P1.explanation)
  })
})

describe('grading', () => {
  it('is a deterministic check against the key', () => {
    expect(grade(P1, 'b')).toBe(true)
    for (const id of ['a', 'c', 'd'] as OptionId[]) expect(grade(P1, id)).toBe(false)
  })

  // A fake of record_attempt with the same UNIQUE (user, challenge) rule and streak rule.
  function fakeDb() {
    const attempts = new Map<string, { selected: OptionId; correct: boolean }>()
    let streak = 0
    const deps = (user: string | null, puzzles: StoredPuzzle[]): AnswerDeps => ({
      getPuzzle: async n => puzzles.find(p => p.number === n) ?? null,
      record: async (p, selected): Promise<RecordOutcome | null> => {
        if (!user) return null
        const key = `${user}:${p.number}`
        const prior = attempts.get(key)
        if (prior) return { ...prior, streak, alreadyAnswered: true }
        const correct = grade(p, selected)
        attempts.set(key, { selected, correct })
        streak += 1
        return { selected, correct, streak, alreadyAnswered: false }
      },
    })
    return { deps, attempts }
  }
  const now = new Date('2026-12-19T12:00:00Z')
  const live = [approved(P1, '2026-12-19')]

  it('starts the streak at 1 on the first solve', async () => {
    const { deps } = fakeDb()
    const r = (await answerPuzzle(deps('u1', live), { number: 1, selected: 'b', tz: 'UTC' }, now)) as AnswerResult
    expect(r).toMatchObject({ correct: true, streak: 1, alreadyAnswered: false, signedIn: true, correctOption: 'b' })
    expect(r.fixedQuery).toBe(P1.fixedQuery)
  })

  it('scores only one attempt per puzzle per learner', async () => {
    const { deps, attempts } = fakeDb()
    await answerPuzzle(deps('u1', live), { number: 1, selected: 'a', tz: 'UTC' }, now)
    const again = (await answerPuzzle(deps('u1', live), { number: 1, selected: 'b', tz: 'UTC' }, now)) as AnswerResult
    expect(attempts.size).toBe(1)
    expect(again).toMatchObject({ alreadyAnswered: true, selected: 'a', correct: false, streak: 1 })
  })

  it('grades anonymous learners without recording', async () => {
    const { deps, attempts } = fakeDb()
    const r = (await answerPuzzle(deps(null, live), { number: 1, selected: 'b', tz: 'UTC' }, now)) as AnswerResult
    expect(r).toMatchObject({ correct: true, signedIn: false, streak: null })
    expect(attempts.size).toBe(0)
  })

  it('marks an answer given on another day than the puzzle as late', async () => {
    const { deps } = fakeDb()
    const ask = async (tz: string) => (await answerPuzzle(deps(null, live), { number: 1, selected: 'b', tz }, now)) as AnswerResult
    expect((await ask('UTC')).late).toBe(false)
    // Already 20 December in Kiritimati.
    expect((await ask('Pacific/Kiritimati')).late).toBe(true)
  })

  it('refuses drafts, future and unknown puzzles', async () => {
    const { deps } = fakeDb()
    expect(await answerPuzzle(deps(null, [{ ...P1, publishDate: '2026-12-01' }]), { number: 1, selected: 'b', tz: 'UTC' }, now)).toEqual({ error: 'not_available' })
    expect(await answerPuzzle(deps(null, [approved(P1, '2026-12-25')]), { number: 1, selected: 'b', tz: 'UTC' }, now)).toEqual({ error: 'not_available' })
    expect(await answerPuzzle(deps(null, live), { number: 99, selected: 'b', tz: 'UTC' }, now)).toEqual({ error: 'not_found' })
  })
})

describe('share text', () => {
  it('matches the agreed format and has no spoilers', () => {
    const text = shareText({ number: 14, correct: true, seconds: 42, streak: 12, siteUrl: 'https://datizdaily.com/' })
    expect(text).toBe('Datiz puzzle 14. Caught the AI bug in 42s. Streak 12.\nhttps://datizdaily.com/today')
    expect(shareText({ number: 3, correct: false, seconds: 95, streak: 0, siteUrl: 'https://x.test' }))
      .toBe('Datiz puzzle 3. The AI bug got past me.\nhttps://x.test/today')
    expect(shareText({ number: 3, correct: true, seconds: 95, streak: 1, siteUrl: 'https://x.test' })).toContain('in 1m 35s')
    expect(text).not.toMatch(/[\u2013\u2014]/)
  })
})

describe('anonymous results in the browser', () => {
  const result = (number: number, correct: boolean): AnswerResult => ({
    number, selected: 'a', correct, streak: null, alreadyAnswered: false, signedIn: false,
    correctOption: 'a', explanation: '', fixedQuery: '', whyAi: '',
  })

  it('keeps the first answer and counts the streak from the first solve', () => {
    const s = new MemoryStorage() as unknown as Storage
    expect(localStreak('2026-12-19', s)).toBe(0)
    saveResult({ date: '2026-12-19', seconds: 30, result: result(1, true) }, s)
    expect(localStreak('2026-12-19', s)).toBe(1)
    saveResult({ date: '2026-12-19', seconds: 5, result: result(1, false) }, s)
    expect(loadResult(1, s)?.result.correct).toBe(true)
    saveResult({ date: '2026-12-20', seconds: 30, result: result(2, false) }, s)
    expect(localStreak('2026-12-20', s)).toBe(2)
    expect(localStreak('2026-12-21', s)).toBe(2)
    expect(localStreak('2026-12-22', s)).toBe(0)
    expect(localWins(s)).toBe(1)
  })

  it('never throws when storage is blocked', () => {
    const broken = { getItem() { throw new Error('blocked') }, setItem() { throw new Error('blocked') } } as unknown as Storage
    expect(loadResult(1, broken)).toBeNull()
    expect(saveResult({ date: '2026-12-19', seconds: 1, result: result(1, true) }, broken)).toBe(false)
    expect(localStreak('2026-12-19', broken)).toBe(0)
    expect(loadResult(1, null)).toBeNull()
  })
})

describe('verifier catches broken puzzles', () => {
  it('fails loudly with the puzzle number', () => {
    const wrongKey = { ...P1, options: P1.options.map(o => ({ ...o, correct: o.id === 'a' ? true : undefined })) as typeof P1.options }
    expect(() => verifyPuzzle(wrongKey)).toThrow(/Puzzle 1 failed/)
    expect(() => verifyPuzzle({ ...P1, aiQuery: P1.fixedQuery })).toThrow(/no visible bug/)
    expect(() => verifyPuzzle({ ...P1, prompt: `${P1.prompt} \u2014 now` })).toThrow(/em dash/)
  })
})
