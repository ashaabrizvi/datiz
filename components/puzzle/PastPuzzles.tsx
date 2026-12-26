'use client'
import Link from 'next/link'
import { useEffect, useState } from 'react'
import { PRACTICE_LIVE } from '@/lib/features'
import { loadResult } from '@/lib/puzzles/localStore'
import type { PastPuzzle } from '@/lib/puzzles/types'
import { ArrowIcon, CheckIcon, CrossIcon } from '@/components/ui/Icons'

export type Played = Record<number, boolean>

function prettyDay(date: string): string {
  return new Date(`${date}T12:00:00Z`).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' })
}

/** Signed in: what the database says. Otherwise: what this browser remembers. */
function usePlayed(puzzles: PastPuzzle[], signedIn: boolean, played: Played): Played {
  const [local, setLocal] = useState<Played>({})
  useEffect(() => {
    if (signedIn) return
    // Browser storage is an outside system: read it after mount.
    const read = () => {
      const found: Played = {}
      for (const p of puzzles) {
        const saved = loadResult(p.number)
        if (saved) found[p.number] = saved.result.correct
      }
      setLocal(found)
    }
    read()
  }, [puzzles, signedIn])
  return signedIn ? played : local
}

/** The last 7 days. The title never names the bug, so the list has no spoilers. */
export function PastPuzzles({ puzzles, signedIn, played }: { puzzles: PastPuzzle[]; signedIn: boolean; played: Played }) {
  return <Rows puzzles={puzzles} played={usePlayed(puzzles, signedIn, played)} />
}

/** Puzzles older than 7 days. They can be read, not played. */
export function OlderPuzzles({ puzzles }: { puzzles: PastPuzzle[] }) {
  return <Rows puzzles={puzzles} played={{}} action="Read" />
}

/** Shown after an answer: up to three puzzles not played yet, and Practice. On launch day there are no past puzzles, so Practice stands alone. */
export function MorePuzzles({ puzzles, signedIn, played, except, late }: { puzzles: PastPuzzle[]; signedIn: boolean; played: Played; except: number; late: boolean }) {
  const done = usePlayed(puzzles, signedIn, played)
  const next = puzzles.filter(p => p.number !== except && !(p.number in done)).slice(0, 3)
  if (next.length === 0 && !PRACTICE_LIVE) return null
  return (
    <section aria-labelledby="more-heading" className="space-y-3 rounded-card border border-border bg-card p-5 sm:p-6">
      <div>
        <h2 id="more-heading" className="font-display text-[20px] font-semibold text-text">{next.length > 0 ? 'Want another one?' : 'Want to keep going?'}</h2>
        {next.length > 0 && <p className="mt-1 text-[15px] text-muted">{late ? 'More from the last 7 days.' : 'Past puzzles are extra. They do not change your streak or earn XP.'}</p>}
      </div>
      {next.length > 0 && (
        <>
          <Rows puzzles={next} played={{}} />
          <Link href="/past" className="inline-flex min-h-12 items-center text-[15px] font-semibold text-accent underline underline-offset-4">See all past puzzles</Link>
        </>
      )}
      {PRACTICE_LIVE && (
        <div className={next.length > 0 ? 'border-t border-border pt-4' : ''}>
          <p className="text-[15px] text-text">Practice is a short set of SQL questions you can answer any time.{signedIn ? '' : ' You need a free account.'}</p>
          <Link href="/challenge" className="inline-flex min-h-12 items-center text-[15px] font-semibold text-accent underline underline-offset-4">Go to Practice</Link>
        </div>
      )}
    </section>
  )
}

function Rows({ puzzles, played, action = 'Play' }: { puzzles: PastPuzzle[]; played: Played; action?: 'Play' | 'Read' }) {
  return (
    <ul className="divide-y divide-border rounded-card border border-border bg-card">
      {puzzles.map(p => (
        <li key={p.number}>
          <Link href={`/puzzle/${p.number}`} className="flex min-h-16 items-center justify-between gap-4 px-4 py-3 hover:underline sm:px-5">
            <span>
              <span className="block text-[16px] font-semibold text-text">{p.title}</span>
              <span className="mt-0.5 block text-[14px] text-muted">
                Puzzle {p.number}, {prettyDay(p.publishDate)}, {p.difficulty}
              </span>
            </span>
            <span className="inline-flex shrink-0 items-center gap-1.5 text-[14px] font-semibold text-text">
              {p.number in played ? (
                played[p.number] ? (
                  <><CheckIcon className="text-success" /> Caught it</>
                ) : (
                  <><CrossIcon className="text-error" /> Not caught</>
                )
              ) : (
                <>{action} <ArrowIcon /></>
              )}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  )
}
