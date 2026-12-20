import { BRAND_COLORS as c, ICON_ROWS } from '@/lib/brand'

/** The Datiz icon. Fixed brand colours in every theme, never recoloured. Minimum 16px. */
export function LogoMark({ size = 28, title }: { size?: number; title?: string }) {
  const px = Math.max(16, size)
  return (
    <svg
      width={px}
      height={px}
      viewBox="0 0 120 120"
      role={title ? 'img' : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      className="shrink-0"
    >
      <rect x="2.5" y="2.5" width="115" height="115" rx="24" fill={c.cream} stroke={c.ink} strokeWidth="5" />
      {ICON_ROWS.map(r => (
        <path key={r.d} d={r.d} fill={r.bug ? c.coral : c.ink} />
      ))}
    </svg>
  )
}

/**
 * The mark plus the word "Datiz" in Fraunces. The word follows the theme text colour.
 * Header uses 28px. Anywhere else the mark is at least 24px.
 */
export function Logo({ size = 28, className = '' }: { size?: number; className?: string }) {
  const mark = Math.max(24, size)
  return (
    <span className={`inline-flex items-center gap-2 font-display font-bold text-text ${className}`}>
      <LogoMark size={mark} />
      <span style={{ fontSize: Math.round(mark * 0.8) }}>Datiz</span>
    </span>
  )
}
