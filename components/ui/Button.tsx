import { ButtonHTMLAttributes, forwardRef } from 'react'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost' | 'outline'
  size?: 'sm' | 'md' | 'lg'
}

/** Shared button classes, so links can look like buttons too. See docs/DESIGN.md. */
export function buttonClass({ variant = 'primary', size = 'md', className = '' }: Pick<ButtonProps, 'variant' | 'size' | 'className'> = {}) {
  const base = 'inline-flex items-center justify-center gap-2 rounded-control font-sans font-semibold transition-[background-color,border-color,color,opacity] cursor-pointer no-underline disabled:opacity-50 disabled:cursor-not-allowed'
  const variants = {
    primary: 'bg-accent text-on-accent hover:opacity-90',
    secondary: 'border border-control bg-card text-text hover:border-text',
    outline: 'border border-control bg-card text-text hover:border-text',
    ghost: 'bg-transparent text-muted hover:text-text',
  }
  // Every size keeps a 48px tap target; sm only trims padding and type.
  const sizes = {
    sm: 'min-h-12 px-4 text-[14px]',
    md: 'min-h-12 px-5 text-[15px]',
    lg: 'min-h-[52px] px-6 text-[16px]',
  }
  return `${base} ${variants[variant]} ${sizes[size]} ${className}`
}

// Radius 10px. lg is the main action size.
export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, ...props }, ref) => (
    <button ref={ref} className={buttonClass({ variant, size, className })} {...props}>
      {children}
    </button>
  )
)
Button.displayName = 'Button'
