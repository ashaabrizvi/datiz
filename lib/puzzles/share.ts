// Share text. No spoilers: it never names the bug or the answer.

export function shareText({ number, correct, seconds, streak, siteUrl }: {
  number: number
  correct: boolean
  seconds: number | null
  streak: number
  siteUrl: string
}): string {
  const time = seconds !== null && Number.isFinite(seconds) && seconds >= 0 ? formatSeconds(seconds) : null
  const line = correct
    ? `Caught the AI bug${time ? ` in ${time}` : ''}.`
    : 'The AI bug got past me today.'
  const parts = [`Datiz puzzle ${number}.`, line]
  if (streak > 0) parts.push(`Streak ${streak}.`)
  return `${parts.join(' ')}\n${siteUrl.replace(/\/$/, '')}/today`
}

export function formatSeconds(seconds: number): string {
  const s = Math.round(seconds)
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  return `${m}m ${String(s % 60).padStart(2, '0')}s`
}
