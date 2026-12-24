import { ImageResponse } from 'next/og'
import { OG_COLORS as c } from './colors'
import { HEADLINE, SITE_NAME, SUBLINE } from '@/lib/site'
import { BRAND_COLORS as b, ICON_ROWS } from '@/lib/brand'

export const OG_SIZE = { width: 1200, height: 630 }
export const OG_ALT = `${SITE_NAME}: ${HEADLINE}`

const WEEK = [true, true, true, true, true, false, false]

/** The tile icon plus the name. Inline SVG, so no image fetch or runtime rasterising is needed. */
function Brand() {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
      <svg width="64" height="64" viewBox="0 0 120 120">
        <rect x="2.5" y="2.5" width="115" height="115" rx="24" fill={b.cream} stroke={b.ink} strokeWidth="5" />
        {ICON_ROWS.map(r => (
          <path key={r.d} d={r.d} fill={r.bug ? b.coral : b.ink} />
        ))}
      </svg>
      <div style={{ fontSize: 44, fontWeight: 700 }}>{SITE_NAME}</div>
    </div>
  )
}

/** The shared social card: name, headline, line two and a small streak row. Synthetic numbers. */
export function renderSocialImage() {
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: c.bg, padding: '64px 72px', color: c.text }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Brand />
          <div style={{ display: 'flex', fontSize: 24, color: c.muted }}>Daily puzzle for data people</div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <div style={{ fontSize: 72, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1, maxWidth: 980, textWrap: 'balance' }}>{HEADLINE}</div>
          <div style={{ fontSize: 34, marginTop: 24, color: c.muted, maxWidth: 980 }}>{SUBLINE}</div>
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
            Play today&apos;s puzzle
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}

/** Per puzzle share card. Shows the number only: no answer, no bug type, no query. */
export function renderPuzzleImage(number: number | null) {
  const title = number ? `${SITE_NAME} puzzle ${number}, can you spot the bug?` : `${SITE_NAME} daily puzzle, can you spot the bug?`
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', background: c.bg, padding: '64px 72px', color: c.text }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <Brand />
          <div style={{ display: 'flex', fontSize: 24, color: c.muted }}>{SUBLINE}</div>
        </div>
        <div style={{ display: 'flex', fontSize: 76, fontWeight: 700, lineHeight: 1.08, letterSpacing: -1, maxWidth: 1000 }}>{title}</div>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', fontSize: 28, color: c.muted }}>An AI wrote a query. One thing is wrong.</div>
          <div style={{ display: 'flex', background: c.accent, color: c['on-accent'], fontSize: 28, fontWeight: 700, borderRadius: 10, padding: '16px 28px' }}>
            Play the puzzle
          </div>
        </div>
      </div>
    ),
    OG_SIZE,
  )
}
