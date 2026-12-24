'use client'
import { useState, useSyncExternalStore } from 'react'
import { Button } from '@/components/ui/Button'
import { CheckIcon } from '@/components/ui/Icons'
import type { ReminderState } from '@/lib/reminder/server'
import { SaveError } from './SaveError'
import { useReminder } from './useReminder'

const HIDE_KEY = 'datiz_reminder_no'
const noSubscribe = () => () => {}
function saidNo(): boolean {
  try {
    return localStorage.getItem(HIDE_KEY) === '1'
  } catch {
    return false
  }
}

/** Offered after today's answer to signed in players. "No thanks" is remembered in this browser. */
export function ReminderOffer({ initial }: { initial: ReminderState }) {
  const { state, status, save } = useReminder(initial)
  const saidNoBefore = useSyncExternalStore(noSubscribe, saidNo, () => true)
  const [hidden, setHidden] = useState(false)
  if (initial.on || hidden || (saidNoBefore && !state.on)) return null

  if (state.on) {
    return (
      <p role="status" className="flex items-start gap-2 rounded-control border border-border bg-bg p-4 text-[15px] text-text">
        <CheckIcon className="mt-0.5 shrink-0 text-success" /> <span>Done. We will email you each morning, unless you have already played. You can turn it off in Settings.</span>
      </p>
    )
  }
  return (
    <div className="rounded-control border border-border bg-bg p-4">
      <p className="text-[15px] font-semibold text-text">Want a reminder to play each morning?</p>
      <p className="mt-1 text-[15px] leading-relaxed text-muted">One email a day, only if you have not played yet. You can stop it in one tap.</p>
      <div className="mt-3 flex flex-wrap gap-2">
        <Button variant="outline" disabled={status === 'saving'} onClick={() => save(true)}>{status === 'saving' ? 'Saving' : 'Email me each morning'}</Button>
        <Button
          variant="ghost"
          onClick={() => {
            try { localStorage.setItem(HIDE_KEY, '1') } catch {}
            setHidden(true)
          }}
        >
          No thanks
        </Button>
      </div>
      <SaveError status={status} />
    </div>
  )
}
