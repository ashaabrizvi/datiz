// WCAG 2.x contrast helpers, used by tests/theme.test.ts.

export function luminance(hex: string): number {
  const n = hex.replace('#', '')
  const [r, g, b] = [0, 2, 4].map(i => parseInt(n.slice(i, i + 2), 16) / 255)
  const lin = (c: number) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b)
}

export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Reads `--name: #RRGGBB;` pairs from a CSS block body. */
export function parseTokens(block: string): Record<string, string> {
  const out: Record<string, string> = {}
  for (const m of block.matchAll(/--([a-z-]+):\s*(#[0-9A-Fa-f]{6})\s*;/g)) out[m[1]] = m[2].toUpperCase()
  return out
}

/** Text tokens. Each must reach 4.5:1 on both page backgrounds. */
export const TEXT_TOKENS = ['text', 'muted', 'accent', 'success', 'error', 'streak', 'chip'] as const
export const SURFACES = ['bg', 'card'] as const

/**
 * Every pair the UI draws. min: 4.5 for text, 3 for borders, rings and icons
 * (WCAG 1.4.11 non-text contrast).
 */
export const PAIRS: { fg: string; bg: string; min: number; use: string }[] = [
  ...TEXT_TOKENS.flatMap(fg => SURFACES.map(bg => ({ fg, bg, min: 4.5, use: `${fg} text on ${bg}` }))),
  { fg: 'on-accent', bg: 'accent', min: 4.5, use: 'Primary button label' },
  ...SURFACES.map(bg => ({ fg: 'control', bg, min: 3, use: `Option, input and button border on ${bg}` })),
  ...SURFACES.map(bg => ({ fg: 'focus', bg, min: 3, use: `Focus ring on ${bg}` })),
  ...SURFACES.map(bg => ({ fg: 'accent', bg, min: 3, use: `Selected option outline on ${bg}` })),
  ...SURFACES.map(bg => ({ fg: 'error', bg, min: 3, use: `Wrong option outline on ${bg}` })),
  ...SURFACES.map(bg => ({ fg: 'success', bg, min: 3, use: `Correct option outline on ${bg}` })),
  ...SURFACES.map(bg => ({ fg: 'streak', bg, min: 3, use: `Done day dot on ${bg}` })),
  ...SURFACES.map(bg => ({ fg: 'text', bg, min: 3, use: `Today ring on ${bg}` })),
  { fg: 'card', bg: 'streak', min: 4.5, use: 'Check mark and day letter inside a done day' },
]
