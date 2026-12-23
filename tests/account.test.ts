import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { hasSessionCookie } from '@/lib/supabase/lazy'
import { USERNAME_PATTERN } from '@/lib/username'

describe('session cookie hint', () => {
  it('sees whole and split session cookies', () => {
    expect(hasSessionCookie('datiz_tz=UTC; sb-abc-auth-token=base64-xyz')).toBe(true)
    expect(hasSessionCookie('sb-abc-auth-token.0=base64-xyz; sb-abc-auth-token.1=q')).toBe(true)
  })
  it('ignores visitors and half finished sign ins', () => {
    expect(hasSessionCookie('')).toBe(false)
    expect(hasSessionCookie('datiz_tz=UTC')).toBe(false)
    expect(hasSessionCookie('sb-abc-auth-token-code-verifier=xyz')).toBe(false)
    expect(hasSessionCookie('sb-abc-auth-token=')).toBe(false)
  })
})

describe('public names', () => {
  it('accepts simple names and refuses the rest', () => {
    for (const ok of ['sam', 'data.sniper', 'learner-07e1ab', 'A_1']) expect(USERNAME_PATTERN.test(ok)).toBe(true)
    for (const no of ['ab', 'two words', 'sam@a.test', 'x'.repeat(21), '<b>sam</b>']) expect(USERNAME_PATTERN.test(no)).toBe(false)
  })
  it('uses the same rule as the database', () => {
    const sql = readFileSync('supabase/migrations/016_private_profiles.sql', 'utf8')
    expect(sql).toContain(`'${USERNAME_PATTERN.source}'`)
  })
})
