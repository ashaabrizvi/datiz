import { BRAND_COLORS as b, ICON_ROWS } from '@/lib/brand'
import { OG_COLORS as c } from '@/lib/og/colors'
import { resultStats, type ShareResult } from '@/lib/puzzles/share'
import { HEADLINE, SITE_NAME } from '@/lib/site'

// The share card: the question of one puzzle as a portrait image. It is drawn in the
// browser, so no result is sent to a server. No spoilers: CardData has no field for
// the options, the answer, the bug type or the explanation, so none can be drawn.

export const CARD_WIDTH = 1080
export const CARD_HEIGHT = 1350

export interface CardData {
  number: number
  prompt: string
  aiQuery: string
  /** Shown at the bottom, for example "datizdaily.com". */
  host: string
  /** The player's own result. Left out on the card for yesterday's puzzle. */
  result?: ShareResult
}

export interface CardFonts {
  display: string
  sans: string
  mono: string
}

/** The parts of a canvas context the card uses, so tests can record what is drawn. */
export type CardContext = Pick<
  CanvasRenderingContext2D,
  'fillStyle' | 'strokeStyle' | 'lineWidth' | 'font' | 'textAlign' | 'textBaseline' | 'fillText' | 'measureText'
  | 'fillRect' | 'beginPath' | 'roundRect' | 'fill' | 'stroke' | 'save' | 'restore' | 'translate' | 'scale'
>

const PAD = 64
const INNER = CARD_WIDTH - PAD * 2
const CODE_PAD = 32
const HEADER_H = 64
const HEADLINE_SIZE = 60
const HEADLINE_LH = 68
const HEADLINE_SIZE_SMALL = 48
const CODE_LH = 1.45
const FOOTER_H = 200
const GAP = 30

export function wrapWords(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(/\s+/).filter(Boolean)) {
    const next = line ? `${line} ${word}` : word
    if (line && measure(next) > maxWidth) {
      lines.push(line)
      line = word
    } else {
      line = next
    }
  }
  if (line) lines.push(line)
  return lines
}

/** Breaks long code lines at a space and indents what follows, so nothing is cut off. */
export function wrapCode(code: string, maxChars: number): string[] {
  return code.split('\n').flatMap(raw => {
    const out: string[] = []
    const indent = ' '.repeat((raw.match(/^ */)?.[0].length ?? 0) + 4)
    let rest = raw
    while (rest.length > maxChars) {
      const firstInk = rest.search(/\S/)
      const at = rest.lastIndexOf(' ', maxChars)
      const cut = at > firstInk ? at : maxChars
      out.push(rest.slice(0, cut).trimEnd())
      rest = indent + rest.slice(cut).trimStart()
    }
    out.push(rest)
    return out
  })
}

export interface CardLayout {
  promptSize: number
  promptLines: string[]
  codeSize: number
  codeLines: string[]
  /** One line when a long question needs the room, otherwise two. */
  headline: string[]
  headlineSize: number
  /** Height of the headline, request and query together. */
  height: number
}

export const CARD_BODY_H = CARD_HEIGHT - PAD * 2 - HEADER_H - FOOTER_H - GAP * 2

/** Largest text that fits. Long code lines are only wrapped when the text would get too small. */
export function layoutCard(data: Pick<CardData, 'prompt' | 'aiQuery'>, measure: (font: 'sans' | 'mono', size: number, text: string) => number): CardLayout {
  const longest = Math.max(...data.aiQuery.split('\n').map(l => l.length))
  let layout: CardLayout | null = null
  for (let codeSize = 34; codeSize >= 16; codeSize--) {
    const maxChars = Math.floor((INNER - CODE_PAD * 2) / measure('mono', codeSize, 'M'))
    if (longest > maxChars && codeSize > 23) continue
    const promptSize = Math.min(36, Math.max(26, codeSize + 6))
    const promptLines = wrapWords(data.prompt, INNER, s => measure('sans', promptSize, s))
    const codeLines = wrapCode(data.aiQuery, maxChars)
    const small = codeSize < 26
    const headline = small ? [HEADLINE] : HEADLINE.split(/(?<=\.) /)
    const height =
      HEADLINE_LH * headline.length + GAP + promptLines.length * promptSize * 1.4 + GAP + codeLines.length * codeSize * CODE_LH + CODE_PAD * 2
    layout = { promptSize, promptLines, codeSize, codeLines, headline, headlineSize: small ? HEADLINE_SIZE_SMALL : HEADLINE_SIZE, height }
    if (height <= CARD_BODY_H) return layout
  }
  return layout!
}

export function drawCard(ctx: CardContext, data: CardData, fonts: CardFonts): CardLayout {
  const layout = layoutCard(data, (font, size, text) => {
    ctx.font = `400 ${size}px ${fonts[font]}`
    return ctx.measureText(text).width
  })
  const text = (s: string, x: number, y: number, font: string, color: string, align: CanvasTextAlign = 'left') => {
    ctx.font = font
    ctx.fillStyle = color
    ctx.textAlign = align
    ctx.fillText(s, x, y)
  }
  const box = (x: number, y: number, w: number, h: number) => {
    ctx.beginPath()
    ctx.roundRect(x, y, w, h, 20)
    ctx.fillStyle = c.card
    ctx.fill()
    ctx.strokeStyle = c.border
    ctx.lineWidth = 2
    ctx.stroke()
  }

  ctx.textBaseline = 'middle'
  ctx.fillStyle = c.bg
  ctx.fillRect(0, 0, CARD_WIDTH, CARD_HEIGHT)

  // Header: icon, name, puzzle number.
  drawIcon(ctx, PAD, PAD, HEADER_H)
  text(SITE_NAME, PAD + HEADER_H + 18, PAD + HEADER_H / 2 + 2, `700 44px ${fonts.display}`, c.text)
  text(`Puzzle ${data.number}`, CARD_WIDTH - PAD, PAD + HEADER_H / 2 + 2, `600 32px ${fonts.sans}`, c.muted, 'right')

  // Headline, request and query, centred in the space between header and footer.
  let y = PAD + HEADER_H + GAP + Math.max(0, (CARD_BODY_H - layout.height) / 2)
  for (const line of layout.headline) {
    text(line, PAD, y + HEADLINE_LH / 2, `700 ${layout.headlineSize}px ${fonts.display}`, c.text)
    y += HEADLINE_LH
  }
  y += GAP
  for (const line of layout.promptLines) {
    text(line, PAD, y + (layout.promptSize * 1.4) / 2, `400 ${layout.promptSize}px ${fonts.sans}`, c.text)
    y += layout.promptSize * 1.4
  }
  y += GAP
  const lh = layout.codeSize * CODE_LH
  box(PAD, y, INNER, layout.codeLines.length * lh + CODE_PAD * 2)
  y += CODE_PAD
  for (const line of layout.codeLines) {
    text(line, PAD + CODE_PAD, y + lh / 2, `400 ${layout.codeSize}px ${fonts.mono}`, c.text)
    y += lh
  }

  // Footer: the player's result, or the question on the card for yesterday's puzzle.
  const top = CARD_HEIGHT - PAD - FOOTER_H
  if (data.result) {
    box(PAD, top, INNER, 128)
    const stats = resultStats(data.result)
    const colW = (INNER - CODE_PAD * 2) / stats.length
    stats.forEach(([label, value], i) => {
      const x = PAD + CODE_PAD + colW * i
      text(label, x, top + 40, `500 26px ${fonts.sans}`, c.muted)
      text(value, x, top + 84, `700 36px ${fonts.sans}`, label === 'My streak' ? c.streak : c.text)
    })
  } else {
    text('What is wrong with it?', PAD, top + 70, `700 48px ${fonts.display}`, c.accent)
  }
  text(`A new puzzle every day. Play free at ${data.host}`, PAD, CARD_HEIGHT - PAD - 18, `500 28px ${fonts.sans}`, c.muted)
  return layout
}

function drawIcon(ctx: CardContext, x: number, y: number, size: number) {
  ctx.save()
  ctx.translate(x, y)
  ctx.scale(size / 120, size / 120)
  ctx.beginPath()
  ctx.roundRect(2.5, 2.5, 115, 115, 24)
  ctx.fillStyle = b.cream
  ctx.fill()
  ctx.strokeStyle = b.ink
  ctx.lineWidth = 5
  ctx.stroke()
  for (const row of ICON_ROWS) {
    ctx.fillStyle = row.bug ? b.coral : b.ink
    ctx.fill(new Path2D(row.d))
  }
  ctx.restore()
}

/** Draws the card with the page's own fonts. Returns null when the browser cannot make the image. */
export async function renderCard(data: CardData): Promise<Blob | null> {
  try {
    const css = getComputedStyle(document.documentElement)
    const family = (name: string, fallback: string) => {
      const v = css.getPropertyValue(name).trim()
      return v ? `${v}, ${fallback}` : fallback
    }
    const fonts: CardFonts = {
      display: family('--font-fraunces', 'Georgia, serif'),
      sans: family('--font-dm-sans', 'system-ui, sans-serif'),
      mono: family('--font-plex-mono', 'ui-monospace, monospace'),
    }
    // A canvas does not wait for web fonts, so load the ones it uses first.
    await Promise.all(
      [`700 60px ${fonts.display}`, `400 36px ${fonts.sans}`, `500 28px ${fonts.sans}`, `600 32px ${fonts.sans}`, `700 36px ${fonts.sans}`, `400 30px ${fonts.mono}`].map(f =>
        document.fonts.load(f).catch(() => []),
      ),
    )
    const canvas = document.createElement('canvas')
    canvas.width = CARD_WIDTH
    canvas.height = CARD_HEIGHT
    const ctx = canvas.getContext('2d')
    if (!ctx) return null
    drawCard(ctx, data, fonts)
    return await new Promise(resolve => canvas.toBlob(resolve, 'image/png'))
  } catch {
    return null
  }
}

export function cardFileName(number: number): string {
  return `datiz-puzzle-${number}.png`
}
