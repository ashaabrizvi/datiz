import { LAUNCH_DATE } from './site'

/** True while the player's local date (YYYY-MM-DD) is before launch day. */
export function isBeforeLaunch(localDate: string, launch: string = LAUNCH_DATE): boolean {
  return localDate < launch
}

/** Launch day for copy, for example "1 January". */
export function launchLabel(launch: string = LAUNCH_DATE): string {
  return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'long', timeZone: 'UTC' }).format(
    new Date(`${launch}T00:00:00Z`),
  )
}
