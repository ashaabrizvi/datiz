// Event names accepted by /api/events. Add new names here first.
export const EVENT_NAMES = [
  'landing_view',
  'first_challenge_started',
  'first_challenge_solved',
  'waitlist_joined',
  // Daily puzzle. Props: puzzle number, correct, seconds, method, signed_in, and the play days
  // from ./playDays. Never personal data. docs/METRICS.md reads these names, so keep them in step.
  'puzzle_viewed',
  'puzzle_answered',
  'share_clicked',
  'signup_prompt_shown',
  'signup_after_win',
] as const

export type EventName = (typeof EVENT_NAMES)[number]

export function isEventName(value: unknown): value is EventName {
  return typeof value === 'string' && (EVENT_NAMES as readonly string[]).includes(value)
}

/** Keep props small and flat. Drops anything that is not a short string, number or boolean. */
export function cleanProps(props: unknown): Record<string, string | number | boolean> {
  const out: Record<string, string | number | boolean> = {}
  if (!props || typeof props !== 'object') return out
  for (const [k, v] of Object.entries(props).slice(0, 10)) {
    if (k.length > 40) continue
    if (typeof v === 'number' || typeof v === 'boolean') out[k] = v
    else if (typeof v === 'string') out[k] = v.slice(0, 120)
  }
  return out
}
