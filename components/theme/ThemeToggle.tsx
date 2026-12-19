'use client'
import { useTheme } from './useTheme'

/** Quick sun/moon button for headers. Flips between Light and Dark. */
export function ThemeToggle({ className = '' }: { className?: string }) {
  const { resolved, setPref } = useTheme()
  const next = resolved === 'dark' ? 'light' : 'dark'
  const label = resolved === null ? 'Change theme' : resolved === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'

  return (
    <button
      type="button"
      onClick={() => setPref(next)}
      aria-label={label}
      title={label}
      className={`inline-flex h-12 w-12 items-center justify-center rounded-control border border-control bg-card text-text hover:border-text ${className}`}
    >
      {resolved === 'dark' ? <SunIcon /> : resolved === 'light' ? <MoonIcon /> : <span className="h-[18px] w-[18px]" />}
    </button>
  )
}

export function SunIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
    </svg>
  )
}

export function MoonIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
    </svg>
  )
}
