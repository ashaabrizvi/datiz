import Link from 'next/link'
import { BUG_TOPICS, rightOption } from '@/lib/puzzles/topics'
import type { StoredPuzzle } from '@/lib/puzzles/types'
import { Badge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/Button'
import { ArrowIcon } from '@/components/ui/Icons'
import { CodeBlock, Reveal, TableList } from './parts'

/** The answer under a puzzle that can still be played, closed until the reader opens it. */
export function AnswerFold({ puzzle }: { puzzle: StoredPuzzle }) {
  return (
    <details className="rounded-card border border-border bg-card">
      <summary className="min-h-12 cursor-pointer px-5 py-3 text-[15px] font-semibold text-text">Show the answer without playing</summary>
      <div className="space-y-5 border-t border-border p-5 sm:p-6">
        <Reveal answer={rightOption(puzzle)} explanation={puzzle.explanation} fixedQuery={puzzle.fixedQuery} whyAi={puzzle.whyAi} />
      </div>
    </details>
  )
}

/** A puzzle older than 7 days: the question, the bug, the fix and why. Nothing to play, so the answer is open. */
export function PuzzleAnswer({ puzzle }: { puzzle: StoredPuzzle }) {
  const day = new Date(`${puzzle.publishDate}T12:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' })
  return (
    <>
      <article aria-labelledby="answer-title">
        <h1 id="answer-title" className="font-display text-[28px] leading-tight font-semibold text-text">{BUG_TOPICS[puzzle.bugType]}</h1>
        <div className="mt-3 mb-3 flex flex-wrap items-center gap-2 text-[14px] text-muted">
          <Badge>SQL</Badge>
          <Badge className="capitalize">{puzzle.difficulty}</Badge>
          <span>Puzzle {puzzle.number}, {day}</span>
        </div>
        <p className="mb-5 text-[16px] leading-relaxed text-muted">This puzzle can no longer be played. Here are the query, the bug and the fix.</p>

        <div className="space-y-5 rounded-card border border-border bg-card p-5 sm:p-6">
          <section aria-labelledby="question-heading" className="space-y-4">
            <h2 id="question-heading" className="font-display text-[22px] leading-tight font-semibold text-text">{puzzle.title}</h2>
            <p className="text-[16px] leading-relaxed text-text">{puzzle.prompt}</p>
            <TableList tables={puzzle.tables} />
            <div>
              <p className="mb-2 text-[13px] font-semibold text-muted">The AI wrote</p>
              <CodeBlock code={puzzle.aiQuery} label="Query the AI wrote" />
            </div>
          </section>
          <div className="space-y-5 border-t border-border pt-5">
            <Reveal answer={rightOption(puzzle)} explanation={puzzle.explanation} fixedQuery={puzzle.fixedQuery} whyAi={puzzle.whyAi} />
          </div>
        </div>
      </article>

      <section aria-labelledby="try-heading" className="mt-5 rounded-card border border-border bg-card p-5 sm:p-6">
        <h2 id="try-heading" className="font-display text-[22px] font-semibold text-text">Can you spot the next one?</h2>
        <p className="mt-1 mb-4 text-[15px] leading-relaxed text-muted">Datiz has one SQL puzzle a day. It takes about 60 seconds, it is free, and you do not need an account.</p>
        <Link href="/today" className={buttonClass({ size: 'lg', className: 'w-full sm:w-auto' })}>
          Go to today&apos;s puzzle <ArrowIcon />
        </Link>
      </section>
    </>
  )
}
