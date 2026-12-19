import { HTMLAttributes } from 'react'

// Outlined text chip. No fill.
export function Badge({ className = '', children, ...props }: HTMLAttributes<HTMLSpanElement>) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-control border border-control px-2.5 py-0.5 font-sans text-[12px] font-semibold text-chip ${className}`}
      {...props}
    >
      {children}
    </span>
  )
}
