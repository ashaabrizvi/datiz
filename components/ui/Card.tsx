import { HTMLAttributes } from 'react'

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  elevated?: boolean
}

// 20px radius, 1px border, soft shadow in Sunrise only (the token is none in Dusk).
export function Card({ elevated, className = '', children, ...props }: CardProps) {
  return (
    <div
      className={`rounded-card border border-border p-6 shadow-card ${elevated ? 'bg-panel-header' : 'bg-card'} ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}
