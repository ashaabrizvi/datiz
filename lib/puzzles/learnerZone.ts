import 'server-only'
import { cache } from 'react'
import { cookies } from 'next/headers'
import { isValidTimeZone } from './date'
import { TZ_COOKIE } from './tzCookie'

/** The learner's zone comes from a cookie the page sets on first view. Without it, UTC. */
export const learnerTimeZone = cache(async (): Promise<string> => {
  const raw = (await cookies()).get(TZ_COOKIE)?.value
  let tz: string | null = null
  try {
    tz = raw ? decodeURIComponent(raw) : null
  } catch {}
  return isValidTimeZone(tz) ? tz : 'UTC'
})
