'use client'
import { InputHTMLAttributes, forwardRef } from 'react'

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(
  ({ className = '', ...props }, ref) => (
    <input
      ref={ref}
      className={`bg-(--card) border border-(--border) text-(--text) placeholder:text-(--muted) rounded-(--radius-card) px-[18px] py-[14px] text-[14px] font-(family-name:--font-sans) outline-none focus:border-(--accent) transition-colors w-full ${className}`}
      {...props}
    />
  )
)
Input.displayName = 'Input'
