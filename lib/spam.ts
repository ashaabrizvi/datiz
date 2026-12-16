// Basic spam guard for public forms. Pure functions so they can be tested.

/** Forms submitted faster than this are treated as bots. */
export const MIN_FORM_MS = 1500

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase()
}

export function isValidEmail(email: string): boolean {
  if (email.length > 254) return false
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)
}

/**
 * honeypot: a hidden field real people leave empty.
 * elapsedMs: time between the form rendering and submit, measured on the client.
 */
export function looksLikeBot(input: { honeypot?: string; elapsedMs?: number }): boolean {
  if (input.honeypot && input.honeypot.trim() !== '') return true
  if (typeof input.elapsedMs === 'number' && input.elapsedMs < MIN_FORM_MS) return true
  return false
}

/**
 * Fixed window rate limiter. In memory, so on serverless it is per instance
 * and best effort. Good enough to slow a single script; not a hard guarantee.
 */
export class RateLimiter {
  private hits = new Map<string, { count: number; resetAt: number }>()

  constructor(private limit: number, private windowMs: number) {}

  allow(key: string, now: number = Date.now()): boolean {
    const entry = this.hits.get(key)
    if (!entry || now >= entry.resetAt) {
      this.hits.set(key, { count: 1, resetAt: now + this.windowMs })
      this.prune(now)
      return true
    }
    if (entry.count >= this.limit) return false
    entry.count++
    return true
  }

  private prune(now: number) {
    if (this.hits.size < 5000) return
    for (const [k, v] of this.hits) if (now >= v.resetAt) this.hits.delete(k)
  }
}
