import { describe, expect, it } from 'vitest'
import { FIRST_CHALLENGE, checkFirstChallenge } from '@/lib/firstChallenge'

describe('first challenge', () => {
  it('accepts only the operator precedence answer', () => {
    expect(checkFirstChallenge('b')).toBe(true)
    for (const id of ['a', 'c', 'd', '', 'B', 'x']) expect(checkFirstChallenge(id)).toBe(false)
  })

  it('has four options with unique ids', () => {
    const ids = FIRST_CHALLENGE.options.map(o => o.id)
    expect(new Set(ids).size).toBe(4)
  })

  it('fixed query applies the date filter to both statuses', () => {
    expect(FIRST_CHALLENGE.fixedQuery).toContain("status IN ('completed', 'shipped')")
    expect(FIRST_CHALLENGE.fixedQuery).not.toMatch(/\bOR\b/)
  })
})

describe('first challenge feedback', () => {
  it('explains every wrong option', () => {
    for (const o of FIRST_CHALLENGE.options) {
      if (checkFirstChallenge(o.id)) continue
      expect('why' in o && o.why, `option ${o.id} needs a why`).toBeTruthy()
    }
  })

  it('labels the sample as multiple choice', () => {
    expect(FIRST_CHALLENGE.format).toBe('Multiple choice')
  })
})
