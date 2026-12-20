import { describe, expect, it } from 'vitest'
import { isBeforeLaunch, launchLabel } from '@/lib/launch'
import { LAUNCH_DATE } from '@/lib/site'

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
