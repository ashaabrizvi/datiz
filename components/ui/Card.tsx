import { HTMLAttributes } from 'react'

// 14px radius, 1px soft border, solid card fill. No shadow, no tint.
// flush drops the padding, for a table that runs edge to edge.
export function Card({ className = '', flush = false, children, ...props }: HTMLAttributes<HTMLDivElement> & { flush?: boolean }) {
  return (
    <div className={`rounded-card border border-border bg-card ${flush ? '' : 'p-5 sm:p-6'} ${className}`} {...props}>
      {children}
    </div>
  )
}
