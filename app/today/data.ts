import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { isValidTimeZone } from '@/lib/puzzles/date'
import { getTodayPuzzle } from '@/lib/puzzles/server'

/** The learner's zone comes from a cookie the page sets on first view. Without it, UTC. */
export const learnerTimeZone = cache(async (): Promise<string> => {
  const raw = (await cookies()).get('datiz_tz')?.value
  const tz = raw ? decodeURIComponent(raw) : null
  return isValidTimeZone(tz) ? tz : 'UTC'
})

export const loadToday = cache(async () => getTodayPuzzle(await learnerTimeZone()))
