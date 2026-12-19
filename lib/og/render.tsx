import { ImageResponse } from 'next/og'
import { OG_COLORS as c } from './colors'
import { SITE_NAME, TAGLINE, TAGLINE_2 } from '@/lib/site'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_ALT = `${SITE_NAME}: ${TAGLINE}`

const WEEK = [true, true, true, true, true, false, false]

/** The shared social card: name, headline, line two and a small streak row. Synthetic numbers. */
export function renderSocialImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: c.bg, padding: '64px 72px', color: c.text }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ fontSize: 44, fontWeight: 700 }}>{SITE_NAME}</div>
          <div style={{ display: 'flex', fontSize: 24, color: c.muted }}>Daily practice for data work</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1, maxWidth: 980 }}>{TAGLINE}</div>
          <div style={{ fontSize: 34, marginTop: 24, color: c.muted, maxWidth: 980 }}>{TAGLINE_2}</div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14, background: c.card, border: `2px solid ${c.border}`, borderRadius: 14, padding: '18px 24px' }}>
            <div style={{ display: 'flex', fontSize: 26 }}>
              <span style={{ color: c.streak, fontWeight: 700 }}>12-day</span>
              <span style={{ marginLeft: 8 }}>streak</span>
            </div>
            <div style={{ display: 'flex', gap: 10, marginLeft: 16 }}>
              {WEEK.map((done, i) => (
                <div key={i} style={{ width: 26, height: 26, borderRadius: 13, background: done ? c.streak : c.card, border: done ? 'none' : `2px solid ${c.control}` }} />
              ))}
            </div>
          </div>
          <div style={{ display: 'flex', background: c.accent, color: c['on-accent'], fontSize: 28, fontWeight: 700, borderRadius: 10, padding: '16px 28px' }}>
            Try a challenge
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
