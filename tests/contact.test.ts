import { readFileSync } from 'fs'
import { describe, expect, it } from 'vitest'
import { CONTACT_EMAIL_LIVE, CONTACT_EMAIL_OR_NULL } from '@/lib/contact'

describe('contact email', () => {
  it('is hidden until the inbox is live', () => {
    if (!CONTACT_EMAIL_LIVE) expect(CONTACT_EMAIL_OR_NULL).toBeNull()
  })

  it('pages only show the address through the flag', () => {
    for (const f of ['app/contact/page.tsx', 'app/privacy/page.tsx', 'app/terms/page.tsx', 'components/marketing/SiteChrome.tsx']) {
      const src = readFileSync(f, 'utf8')
      expect(src, f).not.toMatch(/\bCONTACT_EMAIL\b(?!_)/)
      expect(src, f).not.toContain('@datizdaily.com')
    }
  })
})
