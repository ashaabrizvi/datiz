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

/** Token pairs the UI draws. min: 4.5 for normal text, 3 for large text and icons. */
export const PAIRS: { fg: string; bg: string; min: number; use: string }[] = [
  { fg: 'text', bg: 'bg', min: 4.5, use: 'Body text, code editor' },
  { fg: 'text', bg: 'card', min: 4.5, use: 'Card text' },
  { fg: 'text', bg: 'panel-header', min: 4.5, use: 'Editor header, nudge panel' },
  { fg: 'text', bg: 'chip-bg', min: 4.5, use: 'Selected option text' },
  { fg: 'text', bg: 'success-bg', min: 4.5, use: 'Explanation on correct card' },
  { fg: 'muted', bg: 'bg', min: 4.5, use: 'Line numbers, secondary text' },
  { fg: 'muted', bg: 'card', min: 4.5, use: 'Secondary text on cards, nav labels' },
  { fg: 'muted', bg: 'panel-header', min: 4.5, use: 'Read only label' },
  { fg: 'muted', bg: 'success-bg', min: 4.5, use: 'XP line on correct card' },
  { fg: 'muted', bg: 'chip-bg', min: 4.5, use: 'Option letter when selected' },
  { fg: 'on-accent', bg: 'accent', min: 4.5, use: 'Primary button label (15px)' },
  { fg: 'accent', bg: 'card', min: 4.5, use: 'Active bottom nav label (12px)' },
  { fg: 'accent', bg: 'bg', min: 3, use: 'Logo (22px bold), today ring, focus ring' },
  { fg: 'chip-text', bg: 'chip-bg', min: 4.5, use: 'Chips, active nav link' },
  { fg: 'streak-pill-text', bg: 'streak-pill-bg', min: 4.5, use: 'Streak pill' },
  { fg: 'success-text', bg: 'success-bg', min: 4.5, use: 'Correct result line and label' },
  { fg: 'on-streak', bg: 'streak', min: 3, use: 'Check mark in done dots' },
  { fg: 'streak-pill-text', bg: 'bg', min: 3, use: 'Done-day dot outline' },
  { fg: 'track-sql', bg: 'card', min: 4.5, use: 'Track label' },
  { fg: 'track-python', bg: 'card', min: 4.5, use: 'Track label' },
  { fg: 'track-excel', bg: 'card', min: 4.5, use: 'Track label' },
  { fg: 'track-biz', bg: 'card', min: 4.5, use: 'Track label' },
]
