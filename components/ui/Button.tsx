'use client'
import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

// Pill buttons. lg is the 50px main action size. See docs/DESIGN.md.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => {
    const base = 'inline-flex items-center justify-center gap-2 rounded-full font-sans font-semibold transition-opacity cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed'
    const variants = {
      primary: 'bg-accent text-on-accent hover:opacity-90',
      secondary: 'border border-border bg-card text-text hover:border-accent',
      outline: 'border border-border bg-card text-text hover:border-accent',
      ghost: 'bg-transparent text-muted hover:text-text',
    }
    const sizes = {
      sm: 'h-9 px-4 text-[13px]',
      md: 'h-11 px-5 text-[14px]',
      lg: 'h-[50px] px-6 text-[15px]',
    }
    return (
      <button ref={ref} className={`${base} ${variants[variant]} ${sizes[size]} ${className}`} {...props}>
        {children}
      </button>
    )
  }
)
Button.displayName = 'Button'
