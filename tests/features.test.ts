import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { dayCount } from '@/lib/puzzles/date'

const read = (f: string) => readFileSync(f, 'utf8')

describe('parts hidden for launch', () => {
  it('every link to Practice goes through the switch', () => {
    for (const f of ['components/nav/TopNav.tsx', 'components/nav/BottomNav.tsx', 'components/nav/AccountMenu.tsx']) {
      const lines = read(f).split('\n').filter(l => l.includes("'/challenge'"))
      expect(lines.length, f).toBeGreaterThan(0)
      lines.forEach(l => expect(l, f).toContain('PRACTICE_LIVE'))
    }
  })

  it('the Practice page and its answer route check the switch', () => {
    expect(read('app/(app)/challenge/page.tsx')).toContain("if (!PRACTICE_LIVE) redirect('/today')")
    expect(read('app/api/challenge/submit/route.ts')).toContain('if (!PRACTICE_LIVE) return')
  })

  it('the email forms check the switch', () => {
    for (const f of ['app/(auth)/login/page.tsx', 'app/(auth)/signup/page.tsx']) expect(read(f), f).toContain('{EMAIL_AUTH_LIVE && (')
    expect(read('app/(auth)/forgot-password/page.tsx')).toContain("if (!EMAIL_AUTH_LIVE) redirect('/login')")
  })
})

describe('dayCount', () => {
  it('uses the singular for one', () => {
    expect([0, 1, 2].map(dayCount)).toEqual(['0 days', '1 day', '2 days'])
  })
})
