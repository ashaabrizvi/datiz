import { describe, expect, it } from 'vitest'
import { cleanProps, isEventName } from '@/lib/analytics/events'

describe('analytics events', () => {
  it('accepts only known names', () => {
    expect(isEventName('landing_view')).toBe(true)
    expect(isEventName('waitlist_joined')).toBe(true)
    expect(isEventName('drop_table')).toBe(false)
    expect(isEventName(42)).toBe(false)
  })
  it('keeps props small and flat', () => {
    const out = cleanProps({ ok: true, n: 3, s: 'x'.repeat(500), obj: { a: 1 }, ['k'.repeat(50)]: 1 })
    expect(out).toEqual({ ok: true, n: 3, s: 'x'.repeat(120) })
    expect(cleanProps(null)).toEqual({})
  })
})
