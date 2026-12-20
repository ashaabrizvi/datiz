export const SITE_NAME = 'Datiz'
// The one place the site address comes from. Set NEXT_PUBLIC_SITE_URL per environment.
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? 'https://datizdaily.com').replace(/\/$/, '')
export const TAGLINE = 'Daily reps for people who work with data.'
export const TAGLINE_2 = 'Write the query. Then catch what the AI got wrong.'
export const CONTACT_EMAIL = 'hello@datizdaily.com'
export const EARLY_OFFER_SEATS = 100

// Landing hero for the daily puzzle.
export const HEADLINE = 'Spot the bug in AI-written data work.'
export const SUBLINE = 'One puzzle a day. About 60 seconds. Free.'

// The day daily puzzles start, as YYYY-MM-DD on each player's own calendar.
// Before it, /today shows the pre-launch message. Change the date here only.
export const LAUNCH_DATE = '2027-01-01'
