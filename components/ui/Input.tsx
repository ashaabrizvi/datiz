'use client'
import { InputHTMLAttributes, forwardRef } from 'react'

// 10px radius, control border, 48px tall. The focus ring comes from :focus-visible in globals.css.
export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input
      ref={ref}
      className={`min-h-12 w-full rounded-control border border-control bg-card px-4 py-3 font-sans text-[16px] text-text placeholder:text-muted focus:border-text ${className}`}
      {...props}
    />
  )
)
Input.displayName = 'Input'
