'use client'
import { useEffect, useState } from 'react'
import { formatCountdown, msUntilLocalMidnight } from '@/lib/puzzles/date'
import { formatSeconds } from '@/lib/puzzles/share'
import type { PuzzleTable } from '@/lib/puzzles/types'

/** A code block that scrolls sideways on small screens and can be focused to scroll with keys. */
export function CodeBlock({ code, label }: { code: string; label: string }) {
  return (
    <pre
      className="overflow-x-auto rounded-control border border-border bg-bg p-4 font-mono text-[13px] leading-relaxed text-text"
      tabIndex={0}
      aria-label={label}
    >
      <code>{code}</code>
    </pre>
  )
}

export function TableList({ tables }: { tables: PuzzleTable[] }) {
  return (
    <ul className="space-y-1" aria-label="Tables">
      {tables.map(t => (
        <li key={t.name} className="font-mono text-[13px] leading-relaxed break-words text-muted">
          Table <span className="font-semibold text-text">{t.name}</span>({t.columns.join(', ')})
        </li>
      ))}
    </ul>
  )
}

/**
 * Quiet elapsed time since the puzzle was shown. Not announced to screen
 * readers on every tick. The value is measured in the browser, so it is
 * only ever used in the share text.
 */
export function QuietTimer({ startedAt, stoppedAt }: { startedAt: number | null; stoppedAt: number | null }) {
  const [now, setNow] = useState<number | null>(null)
  useEffect(() => {
    if (startedAt === null || stoppedAt !== null) return
    const tick = () => setNow(Date.now())
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [startedAt, stoppedAt])
  if (startedAt === null) return <span className="text-[13px] text-muted tabular-nums" aria-hidden="true">0s</span>
  const end = stoppedAt ?? now ?? startedAt
  const secs = Math.max(0, Math.floor((end - startedAt) / 1000))
  return (
    <span className="text-[13px] text-muted tabular-nums">
      <span className="sr-only">Time: </span>
      {formatSeconds(secs)}
    </span>
  )
}

/** Time left until the learner's next local midnight. Rendered after mount only, so server and client agree. */
export function Countdown() {
  const [ms, setMs] = useState<number | null>(null)
  useEffect(() => {
    const tick = () => setMs(msUntilLocalMidnight(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [])
  return (
    <span className="font-mono text-[15px] font-semibold text-text tabular-nums" aria-label={ms === null ? undefined : `${formatCountdown(ms)} until the next puzzle`}>
      {ms === null ? '-:--:--' : formatCountdown(ms)}
    </span>
  )
}
