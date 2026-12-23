'use client'
import Link from 'next/link'
import { PRACTICE_LIVE } from '@/lib/features'
import { useState } from 'react'
import { usePathname } from 'next/navigation'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { buttonClass } from '@/components/ui/Button'
import { CrossIcon } from '@/components/ui/Icons'
import { Logo } from '@/components/brand/Logo'

const APP_LINKS = [
  { href: '/today', label: 'Today' },
  ...(PRACTICE_LIVE ? [{ href: '/challenge', label: 'Practice' }] : []),
  { href: '/dashboard', label: 'Progress' },
  { href: '/leaderboard', label: 'Ranks' },
  { href: '/profile', label: 'Profile' },
  { href: '/settings', label: 'Settings' },
]

export function TopNav({ isAuth = false }: { isAuth?: boolean }) {
  const [open, setOpen] = useState(false)
  const pathname = usePathname()

  return (
    <>
      <header className="sticky top-0 z-50 border-b border-border bg-bg">
        <div className="mx-auto flex h-16 max-w-[1100px] items-center justify-between px-4 sm:px-6">
          <Link href="/" aria-label="Datiz home" className="inline-flex min-h-12 items-center">
            <Logo size={28} />
          </Link>

          <div className="flex items-center gap-1 sm:gap-2">
            {isAuth ? (
              <nav aria-label="Main" className="hidden items-center gap-1 md:flex">
                {APP_LINKS.map(l => (
                  <NavLink key={l.href} href={l.href} active={pathname === l.href}>{l.label}</NavLink>
                ))}
              </nav>
            ) : (
              <nav aria-label="Main" className="hidden items-center gap-2 md:flex">
                <NavLink href="/login">Sign in</NavLink>
                <Link href="/signup" className={buttonClass({ size: 'sm' })}>
                  Start for free
                </Link>
              </nav>
            )}

            <ThemeToggle />

            {/* Signed-in phones use the bottom nav. Visitors get a menu. */}
            {!isAuth && (
              <button
                className="flex h-12 w-12 items-center justify-center rounded-control text-text md:hidden"
                onClick={() => setOpen(true)}
                aria-label="Open menu"
              >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M4 7h16M4 12h16M4 17h10" />
                </svg>
              </button>
            )}
          </div>
        </div>
      </header>

      {open && (
        <div className="fixed inset-0 z-[100] flex">
          <div className="absolute inset-0 bg-scrim" onClick={() => setOpen(false)} />
          <nav aria-label="Menu" className="relative ml-auto flex h-full w-[300px] flex-col border-l border-border bg-card">
            <div className="flex h-16 items-center justify-between border-b border-border px-6">
              <Logo size={24} />
              <button onClick={() => setOpen(false)} aria-label="Close menu" className="flex h-12 w-12 items-center justify-center rounded-control text-muted hover:text-text"><CrossIcon size={20} /></button>
            </div>
            <div className="flex flex-1 flex-col gap-1 p-6">
              <DrawerLink href="/login" onClick={() => setOpen(false)}>Sign in</DrawerLink>
              <DrawerLink href="/signup" onClick={() => setOpen(false)}>Create account</DrawerLink>
            </div>
            <p className="border-t border-border px-6 py-4 text-[13px] text-muted">
              Daily reps for people who work with data.
            </p>
          </nav>
        </div>
      )}
    </>
  )
}

function NavLink({ href, active, children }: { href: string; active?: boolean; children: React.ReactNode }) {
  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={`inline-flex min-h-12 items-center border-b-2 px-3 text-[15px] ${active ? 'border-accent font-semibold text-accent' : 'border-transparent font-medium text-muted hover:text-text'}`}
    >
      {children}
    </Link>
  )
}

function DrawerLink({ href, onClick, children }: { href: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <Link href={href} onClick={onClick} className="flex min-h-12 items-center rounded-control px-4 text-[16px] text-text hover:underline">
      {children}
    </Link>
  )
}
