import { HTMLAttributes } from 'react'

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  /** A token reference such as var(--track-sql). Without it the badge is a plain chip. */
  color?: string
}

export function Badge({ color, className = '', children, ...props }: BadgeProps) {
  return (
    <span
      style={color ? { color, borderColor: `color-mix(in srgb, ${color} 35%, transparent)`, backgroundColor: 'var(--card)' } : undefined}
      className={`inline-flex items-center gap-1 rounded-full border border-transparent bg-chip-bg px-3 py-1 font-sans text-[12px] font-semibold text-chip-text ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
