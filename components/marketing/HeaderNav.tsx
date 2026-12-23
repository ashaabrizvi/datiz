'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { AccountMenu } from '@/components/nav/AccountMenu'
import { ThemeToggle } from '@/components/theme/ThemeToggle'
import { buttonClass } from '@/components/ui/Button'
import { hasSessionCookie, loadClient } from '@/lib/supabase/lazy'

/**
 * Right side of the site header. Visitors see Sign in and Join the list; signed-in people see
 * Today and their account menu. The session is read in the browser so marketing pages stay static.
 */
export function HeaderNav() {
  const [signedIn, setSignedIn] = useState(false)

  useEffect(() => {
    // Local design review only: ?preview_auth=1 shows the signed-in header. Removed from production builds.
    if (process.env.NODE_ENV !== 'production' && new URLSearchParams(window.location.search).get('preview_auth') === '1') {
      const id = window.setTimeout(() => setSignedIn(true), 0)
      return () => window.clearTimeout(id)
    }
    // Most visitors are signed out, so they never download the sign in library.
    if (!hasSessionCookie(document.cookie)) return
    let live = true
    let stop = () => {}
    loadClient().then(supabase => {
      if (!live) return
      // Fires once straight away with the current session, then on every change.
      const { data } = supabase.auth.onAuthStateChange((_event, session) => setSignedIn(Boolean(session)))
      stop = () => data.subscription.unsubscribe()
    }).catch(() => {})
    return () => {
      live = false
      stop()
    }
  }, [])

  if (signedIn) {
    return (
      <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
        <Link href="/today" className="inline-flex min-h-12 items-center px-2 text-[15px] font-medium text-muted hover:text-text sm:px-3">
          Today
        </Link>
        <AccountMenu />
        <ThemeToggle />
      </nav>
    )
  }

  return (
    <nav aria-label="Site" className="flex items-center gap-1 sm:gap-2">
      <Link href="/today" className="hidden min-h-12 items-center px-3 text-[15px] text-muted hover:text-text sm:inline-flex">
        Today&apos;s puzzle
      </Link>
      <Link href="/login" className="inline-flex min-h-12 items-center px-2 text-[15px] text-muted hover:text-text sm:px-3">
        Sign in
      </Link>
      <Link href="/#early-access" className={buttonClass({ variant: 'outline', size: 'sm' })}>
        Join the list
      </Link>
      <ThemeToggle />
    </nav>
  )
}
