import { HTMLAttributes } from 'react'

// 14px radius, 1px soft border, solid card fill. No shadow, no tint.
export function Card({ className = '', children, ...props }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={`rounded-card border border-border bg-card p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </div>
  )
}
