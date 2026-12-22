'use client'
import { useRouter } from 'next/navigation'
import { useEffect, useRef } from 'react'
import { localDate } from '@/lib/puzzles/date'
import { TZ_COOKIE } from '@/lib/puzzles/tzCookie'

export function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

/**
 * Keeps a server page on the learner's own date. It stores the browser's time zone for
 * the server and reloads the page data once when the server used a different date.
 * With watch on, it also does this at midnight and when the tab is opened again.
 */
export function useLearnerDay(date: string, watch: boolean): void {
  const router = useRouter()
  const askedFor = useRef<string | null>(null)

  useEffect(() => {
    const check = () => {
      const tz = browserTimeZone()
      try {
        document.cookie = `${TZ_COOKIE}=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`
      } catch {}
      const today = localDate(new Date(), tz)
      // Ask once per date, so blocked cookies cannot cause a reload loop.
      if (today !== date && askedFor.current !== today) {
        askedFor.current = today
        router.refresh()
      }
    }
    check()
    if (!watch) return
    const onVisible = () => {
      if (document.visibilityState === 'visible') check()
    }
    const id = window.setInterval(check, 15_000)
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      window.clearInterval(id)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [date, router, watch])
}

/** The same thing for server pages with no client part of their own. */
export function LearnerDay({ date }: { date: string }) {
  useLearnerDay(date, true)
  return null
}
