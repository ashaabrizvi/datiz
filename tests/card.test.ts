import { beforeAll, describe, expect, it } from 'vitest'
import { CARD_BODY_H, CARD_HEIGHT, CARD_WIDTH, drawCard, wrapCode, type CardContext, type CardData } from '@/lib/share/card'
import { dailyPostText, imageDescription } from '@/lib/share/daily'
import { resultStats } from '@/lib/puzzles/share'
import { toPublic } from '@/lib/puzzles/types'
import { SQL_PUZZLES } from '@/puzzles/sql'

const FONTS = { display: 'display', sans: 'sans', mono: 'mono' }

/** Records the text drawn and where. Widths are a little wider than the real fonts. */
function recorder() {
  const drawn: { text: string; left: number; right: number; y: number }[] = []
  const noop = () => {}
  const width = (font: string, s: string) => {
    const size = Number(font.match(/(\d+)px/)![1])
    return s.length * size * (font.endsWith('mono') ? 0.6 : 0.55)
  }
  const ctx = {
    font: '', fillStyle: '', strokeStyle: '', lineWidth: 0, textAlign: 'left', textBaseline: 'middle',
    fillRect: noop, beginPath: noop, roundRect: noop, fill: noop, stroke: noop, save: noop, restore: noop, translate: noop, scale: noop,
    measureText(s: string) { return { width: width(this.font, s) } },
    fillText(s: string, x: number, y: number) {
      const w = width(this.font, s)
      drawn.push({ text: s, left: this.textAlign === 'right' ? x - w : x, right: this.textAlign === 'right' ? x : x + w, y })
    },
  }
  return { ctx: ctx as unknown as CardContext, drawn }
}

beforeAll(() => {
  ;(globalThis as { Path2D?: unknown }).Path2D ??= class {}
})

const squash = (s: string) => s.replace(/\s+/g, ' ').trim()

function cardFor(i: number, result?: CardData['result']): CardData {
  const p = toPublic(SQL_PUZZLES[i])
  return { number: p.number, prompt: p.prompt, aiQuery: p.aiQuery, host: 'datizdaily.com', result }
}

describe('share card', () => {
  it('shows the whole question of every puzzle, inside the image', () => {
    SQL_PUZZLES.forEach((p, i) => {
      const { ctx, drawn } = recorder()
      const layout = drawCard(ctx, cardFor(i, { correct: true, seconds: 95, streak: 120 }), FONTS)
      expect(layout.height, `puzzle ${p.number} height`).toBeLessThanOrEqual(CARD_BODY_H)
      expect(layout.codeSize, `puzzle ${p.number} code size`).toBeGreaterThanOrEqual(20)
      const all = squash(drawn.map(d => d.text).join(' '))
      expect(all, `puzzle ${p.number}`).toContain(squash(p.prompt))
      expect(all, `puzzle ${p.number}`).toContain(squash(p.aiQuery))
      for (const d of drawn) {
        expect(d.left).toBeGreaterThanOrEqual(0)
        expect(d.right, `puzzle ${p.number}: ${d.text}`).toBeLessThanOrEqual(CARD_WIDTH)
        expect(d.y).toBeLessThan(CARD_HEIGHT)
      }
    })
  })

  it('never shows an option, the fix or the explanation', () => {
    SQL_PUZZLES.forEach((p, i) => {
      for (const result of [undefined, { correct: true, seconds: 42, streak: 3 }, { correct: false, seconds: null, streak: 0 }]) {
        const { ctx, drawn } = recorder()
        drawCard(ctx, cardFor(i, result), FONTS)
        const all = squash(drawn.map(d => d.text).join(' '))
        for (const secret of [...p.options.map(o => o.text), p.explanation, p.fixedQuery, p.whyAi, p.bugType]) {
          expect(all, `puzzle ${p.number}`).not.toContain(squash(secret))
        }
      }
    })
  })

  it('shows time and streak only when they are known', () => {
    expect(resultStats({ correct: true, seconds: 42, streak: 1 })).toEqual([['My result', 'Caught it'], ['My time', '42s'], ['My streak', '1 day']])
    expect(resultStats({ correct: false, seconds: null, streak: 0 })).toEqual([['My result', 'It got past me']])
  })

  it('wraps long code lines without losing any code', () => {
    const code = "SELECT a,\n       SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END) AS refunds"
    const lines = wrapCode(code, 40)
    expect(Math.max(...lines.map(l => l.length))).toBeLessThanOrEqual(40)
    expect(squash(lines.join(' '))).toBe(squash(code))
  })

  it('writes the daily post without spoilers', () => {
    const post = dailyPostText({ number: 13, siteUrl: 'https://datizdaily.com/' })
    expect(post).toContain('https://datizdaily.com/today')
    expect(post).toContain('number 13')
    const p = SQL_PUZZLES[0]
    expect(imageDescription(p)).not.toContain(p.options.find(o => o.correct)!.text)
  })
})
