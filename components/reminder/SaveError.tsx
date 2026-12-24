import { AlertIcon } from '@/components/ui/Icons'
import type { SaveStatus } from './useReminder'

export function SaveError({ status }: { status: SaveStatus }) {
  if (status !== 'error' && status !== 'signed-out') return null
  return (
    <p role="alert" className="mt-2 flex items-start gap-2 text-[14px] text-error">
      <AlertIcon className="mt-0.5 shrink-0" />
      <span>{status === 'signed-out' ? 'Not saved. Sign in again, then try once more.' : 'Not saved. Check your connection and try again in a minute.'}</span>
    </p>
  )
}
