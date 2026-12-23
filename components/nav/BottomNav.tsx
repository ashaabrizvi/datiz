'use client'
import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { PRACTICE_LIVE } from '@/lib/features'

const ITEMS = [
  { href: '/today', label: 'Today', icon: <path d="M12 3v3M12 18v3M4.2 7l2.6 1.5M17.2 15.5l2.6 1.5M4.2 17l2.6-1.5M17.2 8.5 19.8 7M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8z" /> },
  ...(PRACTICE_LIVE ? [{ href: '/challenge', label: 'Practice', icon: <path d="M8 7l-5 5 5 5M16 7l5 5-5 5M13.5 5l-3 14" /> }] : []),
  { href: '/dashboard', label: 'Progress', icon: <path d="M4 20V10M10 20V4M16 20v-7M22 20H2" /> },
  { href: '/leaderboard', label: 'Ranks', icon: <path d="M8 21h8M12 17v4M7 4h10v5a5 5 0 0 1-10 0V4zM17 6h3a3 3 0 0 1-3 4M7 6H4a3 3 0 0 0 3 4" /> },
  { href: '/profile', label: 'Profile', icon: <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4 21a8 8 0 0 1 16 0" /> },
]

/** Phone navigation. Each item has an icon and a text label; the current page is also bold and marked for screen readers. */
export function BottomNav({ current }: { current?: string }) {
  const pathname = usePathname()
  const active = current ?? pathname

  return (
    <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card pb-[env(safe-area-inset-bottom)] md:hidden">
      <ul className="mx-auto flex max-w-[520px] justify-around">
        {ITEMS.map(item => {
          const on = active === item.href
          return (
            <li key={item.href}>
              <Link
                href={item.href}
                aria-current={on ? 'page' : undefined}
                className={`flex min-h-14 min-w-[60px] flex-col items-center justify-center gap-0.5 border-t-2 px-3 pt-1.5 pb-2 text-[12px] ${on ? 'border-accent font-bold text-accent' : 'border-transparent font-medium text-muted hover:text-text'}`}
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={on ? 2.2 : 1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  {item.icon}
                </svg>
                {item.label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
