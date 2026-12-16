import { describe, expect, it } from 'vitest'
import { isValidEmail, looksLikeBot, normalizeEmail, RateLimiter, MIN_FORM_MS } from '@/lib/spam'

describe('email', () => {
  it('normalizes case and whitespace', () => {
    expect(normalizeEmail('  Me@Example.COM ')).toBe('me@example.com')
  })
  it('validates shape', () => {
    expect(isValidEmail('a@b.co')).toBe(true)
    expect(isValidEmail('a@b')).toBe(false)
    expect(isValidEmail('a b@c.com')).toBe(false)
    expect(isValidEmail('x'.repeat(250) + '@b.com')).toBe(false)
  })
})

describe('looksLikeBot', () => {
  it('flags a filled honeypot', () => expect(looksLikeBot({ honeypot: 'Acme' })).toBe(true))
  it('flags instant submits', () => expect(looksLikeBot({ elapsedMs: MIN_FORM_MS - 1 })).toBe(true))
  it('passes normal people', () => {
    expect(looksLikeBot({ honeypot: '', elapsedMs: 8000 })).toBe(false)
    expect(looksLikeBot({})).toBe(false)
  })
})

describe('RateLimiter', () => {
  it('blocks after the limit and resets after the window', () => {
    const rl = new RateLimiter(2, 1000)
    expect(rl.allow('ip', 0)).toBe(true)
    expect(rl.allow('ip', 10)).toBe(true)
    expect(rl.allow('ip', 20)).toBe(false)
    expect(rl.allow('other', 20)).toBe(true)
    expect(rl.allow('ip', 1000)).toBe(true)
  })
})
