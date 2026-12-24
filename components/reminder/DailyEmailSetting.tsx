'use client'
import { Button } from '@/components/ui/Button'
import { CheckIcon } from '@/components/ui/Icons'
import type { ReminderState } from '@/lib/reminder/server'
import { SaveError } from './SaveError'
import { useReminder } from './useReminder'

/** The daily email switch on the Settings page. */
export function DailyEmailSetting({ initial }: { initial: ReminderState }) {
  const { state, status, save } = useReminder(initial)
  return (
    <>
      <p className="mb-4 text-[14px] text-muted">
        One email each morning when the new puzzle is ready. If you have already played, we do not send it.
      </p>
      <p className="mb-3 flex items-center gap-2 text-[15px] font-semibold text-text" role="status">
        {state.on ? <><CheckIcon className="text-success" /> On, usually between 8 and 9 in the morning, {state.zone}</> : 'Off'}
      </p>
      <Button variant={state.on ? 'outline' : 'primary'} disabled={status === 'saving'} onClick={() => save(!state.on)}>
        {status === 'saving' ? 'Saving' : state.on ? 'Turn off the daily email' : 'Turn on the daily email'}
      </Button>
      {state.on && <p className="mt-3 text-[14px] text-muted">Moved to a new time zone? Turn the email off and on again.</p>}
      <SaveError status={status} />
    </>
  )
}
