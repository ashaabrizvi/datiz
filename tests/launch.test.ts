import { describe, expect, it } from 'vitest'
import { isBeforeLaunch, launchLabel } from '@/lib/launch'
import { addDays, inStreak, liveStreak, servableUntil } from '@/lib/puzzles/date'
import { LAUNCH_DATE } from '@/lib/site'
import { SQL_PUZZLES } from '@/puzzles/sql'

describe('launch date', () => {
  it('is one valid date', () => {
    expect(LAUNCH_DATE).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    expect(Number.isNaN(Date.parse(`${LAUNCH_DATE}T00:00:00Z`))).toBe(false)
  })

  it('is before launch only on earlier days', () => {
    expect(isBeforeLaunch('2026-12-31', '2027-01-01')).toBe(true)
    expect(isBeforeLaunch('2027-01-01', '2027-01-01')).toBe(false)
    expect(isBeforeLaunch('2027-01-02', '2027-01-01')).toBe(false)
  })

  it('formats the day for copy', () => {
    expect(launchLabel('2027-01-01')).toBe('1 January')
    expect(launchLabel('2027-02-14')).toBe('14 February')
  })
})

describe('the dates people see', () => {
  it('has one puzzle a day from launch with no gaps, so a missing day never ends a streak', () => {
    const dates = SQL_PUZZLES.map(p => p.publishDate).sort()
    expect(dates[0]).toBe(LAUNCH_DATE)
    dates.forEach((d, i) => expect(d).toBe(addDays(LAUNCH_DATE, i)))
  })

  it('starts at local midnight in each time zone', () => {
    const at = (iso: string, tz: string) => isBeforeLaunch(servableUntil(new Date(iso), tz))
    expect(at('2026-12-31T18:29:59Z', 'Asia/Kolkata')).toBe(true)
    expect(at('2026-12-31T18:30:00Z', 'Asia/Kolkata')).toBe(false)
    expect(at('2026-12-31T10:00:00Z', 'Pacific/Kiritimati')).toBe(false)
    expect(at('2027-01-01T04:59:59Z', 'America/New_York')).toBe(true)
    expect(at('2027-01-01T05:00:00Z', 'America/New_York')).toBe(false)
  })
})

describe('streak display', () => {
  it('shows the stored streak until a full day is missed', () => {
    expect(liveStreak(5, '2027-01-10', '2027-01-10')).toBe(5)
    expect(liveStreak(5, '2027-01-09', '2027-01-10')).toBe(5)
    expect(liveStreak(5, '2027-01-08', '2027-01-10')).toBe(0)
    expect(liveStreak(null, null, '2027-01-10')).toBe(0)
  })

  it('marks exactly the days in the streak', () => {
    const marked = (last: string) => ['07', '08', '09', '10'].filter(d => inStreak(`2027-01-${d}`, 2, last))
    expect(marked('2027-01-10')).toEqual(['09', '10'])
    expect(marked('2027-01-09')).toEqual(['08', '09'])
    expect(inStreak('2027-01-10', 0, null)).toBe(false)
  })
})
