import { useState } from 'react'
import { browserTimeZone } from '@/components/puzzle/useLearnerDay'
import type { ReminderState } from '@/lib/reminder/server'

export type SaveStatus = 'idle' | 'saving' | 'error' | 'signed-out'

/** Turns the daily email on or off and keeps what the server saved. */
export function useReminder(initial: ReminderState) {
  const [state, setState] = useState(initial)
  const [status, setStatus] = useState<SaveStatus>('idle')
  async function save(on: boolean) {
    setStatus('saving')
    try {
      const res = await fetch('/api/reminder', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ on, tz: browserTimeZone() }),
      })
      if (res.status === 401) return setStatus('signed-out')
      if (!res.ok) throw new Error('not saved')
      setState(await res.json())
      setStatus('idle')
    } catch {
      setStatus('error')
    }
  }
  return { state, status, save }
}
