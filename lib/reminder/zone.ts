/**
 * A time zone in words, for example "India Standard Time". Browsers can report old city names
 * such as Asia/Calcutta, so the city is never shown. Worked out on the server, so the page and
 * the browser cannot disagree.
 */
export function zoneLabel(tz: string): string {
  if (tz === 'UTC') return 'UTC'
  try {
    const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, timeZoneName: 'longGeneric' }).formatToParts(new Date())
    return parts.find(p => p.type === 'timeZoneName')?.value ?? tz
  } catch {
    return tz
  }
}
