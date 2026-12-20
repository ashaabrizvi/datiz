import { readFileSync, readdirSync, statSync } from 'fs'
import { join } from 'path'
import { describe, expect, it } from 'vitest'
import { contrast, parseTokens, PAIRS, SURFACES, TEXT_TOKENS } from '@/lib/design/contrast'
import { THEME_INIT_SCRIPT, isThemePref } from '@/lib/theme'
import { OG_COLORS } from '@/lib/og/colors'

const css = readFileSync('app/globals.css', 'utf8')
const between = (from: string, to: string) => css.slice(css.indexOf(from), css.indexOf(to, css.indexOf(from)))
const sunrise = parseTokens(between(':root {', '@media (prefers-color-scheme: dark)'))
const inkAuto = parseTokens(between('@media (prefers-color-scheme: dark)', ':root[data-theme="dark"]'))
const inkManual = parseTokens(between(':root[data-theme="dark"]', '@theme inline'))

// If a pair fails, fix the token in globals.css, never this test.

describe('theme tokens', () => {
  it('parsed real token blocks', () => {
    expect(Object.keys(sunrise).length).toBeGreaterThan(10)
    expect(Object.keys(inkManual).length).toBeGreaterThan(10)
  })

  it('defines the same tokens in Sunrise and Ink', () => {
    expect(Object.keys(inkManual).sort()).toEqual(Object.keys(sunrise).sort())
  })

  it('is light unless Dark or Auto was chosen', () => {
    expect(css).toContain(':root[data-theme="auto"] {')
    expect(css).not.toContain(':root:not([data-theme="light"])')
  })

  it('keeps the two Ink blocks identical', () => {
    expect(inkAuto).toEqual(inkManual)
  })

  it('covers every text color on bg and card, borders, focus and on-accent', () => {
    const has = (fg: string, bg: string, min: number) => PAIRS.some(p => p.fg === fg && p.bg === bg && p.min >= min)
    for (const fg of TEXT_TOKENS) for (const bg of SURFACES) expect(has(fg, bg, 4.5)).toBe(true)
    expect(has('on-accent', 'accent', 4.5)).toBe(true)
    for (const bg of SURFACES) {
      expect(has('control', bg, 3)).toBe(true)
      expect(has('focus', bg, 3)).toBe(true)
    }
  })

  for (const [name, tokens] of [['Sunrise', sunrise], ['Ink', inkManual]] as const) {
    for (const p of PAIRS) {
      it(`${name}: ${p.fg} on ${p.bg} meets ${p.min}:1 (${p.use})`, () => {
        expect(tokens[p.fg], `missing --${p.fg}`).toMatch(/^#[0-9A-F]{6}$/)
        expect(tokens[p.bg], `missing --${p.bg}`).toMatch(/^#[0-9A-F]{6}$/)
        expect(contrast(tokens[p.fg], tokens[p.bg])).toBeGreaterThanOrEqual(p.min)
      })
    }
  }
})

describe('social image colors', () => {
  it('match the Sunrise tokens in globals.css', () => {
    for (const [name, hex] of Object.entries(OG_COLORS)) expect(hex, `--${name}`).toBe(sunrise[name])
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
        // Google's logo keeps its brand colors.
        .filter(({ line }) => !line.includes('fill="#'))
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

  it('init script only sets saved choices and survives blocked storage', () => {
    expect(THEME_INIT_SCRIPT).toContain("t==='light'||t==='dark'||t==='auto'")
    expect(THEME_INIT_SCRIPT.startsWith('try{')).toBe(true)
  })

  it('init script sets theme-color from the stylesheet, not a hard-coded value', () => {
    expect(THEME_INIT_SCRIPT).toContain('theme-color')
    expect(THEME_INIT_SCRIPT).toContain("getPropertyValue('--bg')")
    expect(THEME_INIT_SCRIPT).not.toMatch(/#[0-9a-fA-F]{6}/)
  })
})
