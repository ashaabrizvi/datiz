'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import type { PublicPuzzle } from '@/lib/puzzles/types'
import { Badge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/Button'
import { Skeleton } from '@/components/ui/Skeleton'
import { ArrowIcon } from '@/components/ui/Icons'
import { CodeBlock, TableList } from '@/components/puzzle/parts'

type State = { kind: 'loading' } | { kind: 'ready'; puzzle: PublicPuzzle } | { kind: 'none' }

/** A read only preview of today's puzzle. Answering happens on /today. */
export function TodayPreview() {
  const [state, setState] = useState<State>({ kind: 'loading' })

  useEffect(() => {
    let tz = 'UTC'
    try {
      tz = Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
    } catch {}
    const ctrl = new AbortController()
    fetch(`/api/puzzle/today?tz=${encodeURIComponent(tz)}`, { signal: ctrl.signal })
      .then(r => (r.ok ? r.json() : null))
      .then(d => setState(d?.puzzle ? { kind: 'ready', puzzle: d.puzzle } : { kind: 'none' }))
      .catch(() => {
        if (!ctrl.signal.aborted) setState({ kind: 'none' })
      })
    return () => ctrl.abort()
  }, [])

  return (
    <div className="overflow-hidden rounded-card border border-border bg-card text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
        <span className="flex flex-wrap items-center gap-2 text-[13px] font-semibold text-text">
          {state.kind === 'ready' ? <>Today&apos;s puzzle {state.puzzle.number} <Badge className="capitalize">{state.puzzle.difficulty}</Badge></> : "Today's puzzle"}
        </span>
        <span className="text-[13px] text-muted">About 60 seconds</span>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        {state.kind === 'loading' && (
          <div className="space-y-3" aria-busy="true">
            <p className="sr-only" role="status">Loading today&apos;s puzzle</p>
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-32 w-full" />
          </div>
        )}
        {state.kind === 'ready' && (
          <>
            <p className="text-[16px] leading-relaxed text-text">{state.puzzle.prompt}</p>
            <TableList tables={state.puzzle.tables} />
            <div>
              <p className="mb-2 text-[13px] font-semibold text-muted">The AI wrote</p>
              <CodeBlock code={state.puzzle.aiQuery} label="Query the AI wrote" />
            </div>
            <p className="text-[16px] font-semibold text-text">What is wrong with it?</p>
          </>
        )}
        {state.kind === 'none' && (
          <p className="text-[16px] leading-relaxed text-text">
            Each day an AI writes a query with one subtle bug. You have four answers and about a minute to catch it.
          </p>
        )}
        <Link href="/today" className={buttonClass({ size: 'lg', className: 'w-full sm:w-auto' })}>
          {state.kind === 'ready' ? "Answer on today's page" : "Play today's puzzle"} <ArrowIcon />
        </Link>
      </div>
    </div>
  )
}
