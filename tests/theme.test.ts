import { readFileSync, readdirSync, statSync } from 'fs'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { contrast, parseTokens, PAIRS } from '@/lib/design/contrast'
import { THEME_INIT_SCRIPT, isThemePref } from '@/lib/theme'

const css = readFileSync('app/globals.css', 'utf8')
const between = (from: string, to: string) => css.slice(css.indexOf(from), css.indexOf(to, css.indexOf(from)))
const sunrise = parseTokens(between(':root {', '@media (prefers-color-scheme: dark)'))
const duskAuto = parseTokens(between('@media (prefers-color-scheme: dark)', ':root[data-theme="dark"]'))
const duskManual = parseTokens(between(':root[data-theme="dark"]', '@theme inline'))

// Pairs that fail today. Each has a proposed fix in docs/DESIGN.md, waiting for review.
// Remove an entry once its fix lands; the test fails if a listed pair starts passing.
const KNOWN_GAPS = new Set(['Sunrise:on-accent/accent', 'Sunrise:accent/card', 'Sunrise:streak/bg'])

describe('theme tokens', () => {
  it('defines the same tokens in Sunrise and Dusk', () => {
    expect(Object.keys(duskManual).sort()).toEqual(Object.keys(sunrise).sort())
  })

  it('keeps the two Dusk blocks identical', () => {
    expect(duskAuto).toEqual(duskManual)
  })

  for (const [name, tokens] of [['Sunrise', sunrise], ['Dusk', duskManual]] as const) {
    for (const p of PAIRS) {
      const key = `${name}:${p.fg}/${p.bg}`
      it(`${key} meets ${p.min}:1 (${p.use})`, () => {
        const ratio = contrast(tokens[p.fg], tokens[p.bg])
        if (KNOWN_GAPS.has(key)) expect(ratio).toBeLessThan(p.min)
        else expect(ratio).toBeGreaterThanOrEqual(p.min)
      })
    }
  }

  it('uses the --bg tokens as the browser theme color', () => {
    const layout = readFileSync('app/layout.tsx', 'utf8')
    expect(layout).toContain(`color: '${sunrise.bg}'`)
    expect(layout).toContain(`color: '${duskManual.bg}'`)
  })
})

describe('no hard-coded colors in components', () => {
  const files: string[] = []
  const walk = (dir: string) => {
    for (const f of readdirSync(dir)) {
      const p = join(dir, f)
      if (statSync(p).isDirectory()) walk(p)
      else if (/\.tsx?$/.test(p)) files.push(p)
    }
  }
  walk('app')
  walk('components')

  it('has no hex or rgb colors outside globals.css', () => {
    const offenders = files.flatMap(f =>
      readFileSync(f, 'utf8').split('\n')
        .map((line, i) => ({ f, i: i + 1, line }))
        // Google's logo keeps its brand colors; layout.tsx theme colors are checked above.
        .filter(({ f, line }) => !line.includes('fill="#') && !f.endsWith('layout.tsx'))
        .filter(({ line }) => /#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![\w-])|rgba?\(/.test(line)),
    )
    expect(offenders.map(o => `${o.f}:${o.i}`)).toEqual([])
  })
})

describe('theme preference', () => {
  it('accepts only auto, light and dark', () => {
    expect(['auto', 'light', 'dark'].every(isThemePref)).toBe(true)
    expect(isThemePref('sepia')).toBe(false)
    expect(isThemePref(null)).toBe(false)
  })

  it('init script only sets explicit choices and survives blocked storage', () => {
    expect(THEME_INIT_SCRIPT).toContain("t==='light'||t==='dark'")
    expect(THEME_INIT_SCRIPT.startsWith('try{')).toBe(true)
  })
})
