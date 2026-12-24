import { dayCount } from './date'

// Share text. No spoilers: it never names the bug or the answer.

export interface ShareResult {
  correct: boolean
  seconds: number | null
  streak: number
}

export function shareText({ number, correct, seconds, streak, siteUrl, path = '/today' }: {
  number: number
  correct: boolean
  seconds: number | null
  streak: number
  siteUrl: string
  path?: string
}): string {
  const time = seconds !== null && Number.isFinite(seconds) && seconds >= 0 ? formatSeconds(seconds) : null
  const line = correct
    ? `Caught the AI bug${time ? ` in ${time}` : ''}.`
    : 'The AI bug got past me.'
  const parts = [`Datiz puzzle ${number}.`, line]
  if (streak > 0) parts.push(`Streak ${streak}.`)
  return `${parts.join(' ')}\n${siteUrl.replace(/\/$/, '')}${path}`
}

export function formatSeconds(seconds: number): string {
  const s = Math.round(seconds)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return `${m}m ${String(s % 60).padStart(2, '0')}s`
}

/** What the card says about the player. The time and streak are left out when unknown. */
export function resultStats(r: ShareResult): [string, string][] {
  const stats: [string, string][] = [['My result', r.correct ? 'Caught it' : 'It got past me']]
  if (r.seconds !== null && Number.isFinite(r.seconds) && r.seconds >= 0) stats.push(['My time', formatSeconds(r.seconds)])
  if (r.streak > 0) stats.push(['My streak', dayCount(r.streak)])
  return stats
}

/** The same facts as a sentence, for the image description. */
export function resultWords(r: ShareResult): string {
  return resultStats(r).map(([label, value]) => `${label}: ${value}.`).join(' ')
}
