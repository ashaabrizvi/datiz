// Social images cannot read CSS variables, so they take Sunrise values from here.
// tests/theme.test.ts checks these match app/globals.css, so the stylesheet stays the source of truth.
export const OG_COLORS = {
  bg: '#FFF5EE',
  card: '#FFFFFF',
  text: '#2B1D17',
  muted: '#6B5448',
  accent: '#C93C22',
  'on-accent': '#FFFFFF',
  control: '#8F7466',
  border: '#E8D5C6',
  streak: '#8A5200',
} as const
