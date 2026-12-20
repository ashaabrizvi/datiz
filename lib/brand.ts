// The Datiz icon has fixed colours that never change with the theme, so it looks the same
// everywhere (browser tab, home screen, share images, email). This file is the only place
// outside app/globals.css allowed to hold hex colours, and only for the icon.
// Do not use these for UI. UI colours come from the theme tokens.
export const BRAND_COLORS = {
  cream: '#FFF5EE',
  ink: '#2B1D17',
  coral: '#C93C22',
} as const

// Five query result rows shaped like a D. The coral middle row is the bug.
export const ICON_ROWS: readonly { d: string; bug?: true }[] = [
  { d: 'M30 24h41a5 5 0 0 1 0 10h-41z' },
  { d: 'M30 39.5h55a5 5 0 0 1 0 10h-55z' },
  { d: 'M30 55h59a5 5 0 0 1 0 10h-59z', bug: true },
  { d: 'M30 70.5h55a5 5 0 0 1 0 10h-55z' },
  { d: 'M30 86h41a5 5 0 0 1 0 10h-41z' },
]

const c = BRAND_COLORS
const rows = ICON_ROWS.map(r => `<path d="${r.d}" fill="${r.bug ? c.coral : c.ink}"/>`).join('\n')

/** Tile version: website, app icon, favicon. */
export const ICON_TILE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="Datiz">
<rect x="2.5" y="2.5" width="115" height="115" rx="24" fill="${c.cream}" stroke="${c.ink}" stroke-width="5"/>
${rows}
</svg>
`

/** Full bleed version: apple touch icon, LinkedIn, email. */
export const ICON_FULL_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="Datiz">
<rect width="120" height="120" fill="${c.cream}"/>
${rows}
</svg>
`
