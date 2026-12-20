import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import sharp from 'sharp'
import { BRAND_COLORS, ICON_FULL_SVG, ICON_TILE_SVG } from '@/lib/brand'
import { buildIcons } from '../scripts/brand/build-icons'

// The tile SVG exactly as the owner supplied it. The source in lib/brand.ts must not drift.
const OWNER_TILE = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120" role="img" aria-label="Datiz">
<rect x="2.5" y="2.5" width="115" height="115" rx="24" fill="#FFF5EE" stroke="#2B1D17" stroke-width="5"/>
<path d="M30 24h41a5 5 0 0 1 0 10h-41z" fill="#2B1D17"/>
<path d="M30 39.5h55a5 5 0 0 1 0 10h-55z" fill="#2B1D17"/>
<path d="M30 55h59a5 5 0 0 1 0 10h-59z" fill="#C93C22"/>
<path d="M30 70.5h55a5 5 0 0 1 0 10h-55z" fill="#2B1D17"/>
<path d="M30 86h41a5 5 0 0 1 0 10h-41z" fill="#2B1D17"/>
</svg>
`

describe('brand icon', () => {
  it('matches the supplied SVG, and the full bleed version only swaps the first rect', async () => {
    if (process.env.UPDATE_BRAND_ICONS) await buildIcons()
    expect(ICON_TILE_SVG).toBe(OWNER_TILE)
    expect(ICON_FULL_SVG).toBe(OWNER_TILE.replace(/<rect [^>]*\/>/, '<rect width="120" height="120" fill="#FFF5EE"/>'))
  })

  it('uses the fixed brand colours', () => {
    expect(BRAND_COLORS).toEqual({ cream: '#FFF5EE', ink: '#2B1D17', coral: '#C93C22' })
  })

  it('committed files are current', async () => {
    expect(readFileSync('app/icon.svg', 'utf8')).toBe(ICON_TILE_SVG)
    expect(readFileSync('public/brand/datiz-icon.svg', 'utf8')).toBe(ICON_TILE_SVG)
    for (const [file, size] of [['app/apple-icon.png', 180], ['public/brand/datiz-icon-512.png', 512], ['public/brand/datiz-linkedin-1024.png', 1024]] as const) {
      const meta = await sharp(file).metadata()
      expect([file, meta.width, meta.height]).toEqual([file, size, size])
    }
    const ico = readFileSync('app/favicon.ico')
    expect(ico.readUInt16LE(4)).toBe(2)
    expect([ico[6], ico[22]]).toEqual([16, 32])
  })
})
