// Dev only. Renders the Datiz icon files once; the outputs are committed.
// Nothing here runs on Workers. Run: npm run brand:icons (tests/brand.test.ts calls this).
import { writeFileSync } from 'node:fs'
import sharp from 'sharp'
import { ICON_FULL_SVG, ICON_TILE_SVG } from '../../lib/brand'

const png = (svg: string, size: number) =>
  sharp(Buffer.from(svg), { density: Math.ceil((72 * size) / 120) }).resize(size, size).png().toBuffer()

// A .ico file holding PNG images (supported by every current browser).
function ico(images: { size: number; data: Buffer }[]): Buffer {
  const head = Buffer.alloc(6 + 16 * images.length)
  head.writeUInt16LE(0, 0)
  head.writeUInt16LE(1, 2)
  head.writeUInt16LE(images.length, 4)
  let offset = head.length
  images.forEach(({ size, data }, i) => {
    const e = 6 + 16 * i
    head.writeUInt8(size, e)
    head.writeUInt8(size, e + 1)
    head.writeUInt16LE(1, e + 4)
    head.writeUInt16LE(32, e + 6)
    head.writeUInt32LE(data.length, e + 8)
    head.writeUInt32LE(offset, e + 12)
    offset += data.length
  })
  return Buffer.concat([head, ...images.map(i => i.data)])
}

export async function buildIcons() {
  writeFileSync('app/icon.svg', ICON_TILE_SVG)
  writeFileSync('app/apple-icon.png', await png(ICON_FULL_SVG, 180))
  writeFileSync('app/favicon.ico', ico([
    { size: 16, data: await png(ICON_TILE_SVG, 16) },
    { size: 32, data: await png(ICON_TILE_SVG, 32) },
  ]))
  writeFileSync('public/brand/datiz-icon.svg', ICON_TILE_SVG)
  writeFileSync('public/brand/datiz-icon-512.png', await png(ICON_TILE_SVG, 512))
  writeFileSync('public/brand/datiz-linkedin-1024.png', await png(ICON_FULL_SVG, 1024))
}
