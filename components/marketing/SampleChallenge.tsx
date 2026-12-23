'use client'
import { useEffect, useRef, useState } from 'react'
import { FIRST_CHALLENGE as C, checkFirstChallenge } from '@/lib/firstChallenge'
import { browserTimeZone } from '@/components/puzzle/useLearnerDay'
import { isBeforeLaunch } from '@/lib/launch'
import { localDate } from '@/lib/puzzles/date'
import { trackOnce } from '@/lib/analytics/client'
import { OptionButton } from '@/components/challenge/OptionButton'
import { buttonClass } from '@/components/ui/Button'
import { ArrowIcon, StatusLine } from '@/components/ui/Icons'

const ANSWER = C.options.find(o => checkFirstChallenge(o.id))!

/** The preview puzzle on /sample. One tap answers; the check runs in the browser and is deterministic. */
export function SampleChallenge() {
  const [choice, setChoice] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)

  const picked = C.options.find(o => o.id === choice) ?? null
  const correct = picked ? checkFirstChallenge(picked.id) : false

  useEffect(() => {
    if (choice) resultRef.current?.focus()
  }, [choice])

  function answer(id: string) {
    if (choice) return
    trackOnce('first_challenge_started')
    setChoice(id)
    if (checkFirstChallenge(id)) trackOnce('first_challenge_solved', { tries: 1 })
  }

  return (
    <div className="overflow-hidden rounded-card border border-border bg-card text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
        <span className="text-[13px] font-semibold text-text">
          Preview puzzle · {C.track} · {C.format}
        </span>
        <span className="text-[13px] text-muted">About 60 seconds</span>
      </div>

      <div className="space-y-4 p-5 sm:p-6">
        <p className="text-[16px] leading-relaxed text-text">{C.prompt}</p>

        <p className="font-mono text-[13px] text-muted">
          Table <span className="font-semibold text-text">{C.table.name}</span>({C.table.columns.join(', ')})
        </p>

        <div>
          <p className="mb-2 text-[13px] font-semibold text-muted">The AI wrote</p>
          <pre className="overflow-x-auto rounded-control border border-border bg-bg p-4 font-mono text-[13px] leading-relaxed text-text" tabIndex={0} aria-label="Query the AI wrote">
            <code>{C.aiQuery}</code>
          </pre>
        </div>

        <div role="group" aria-labelledby="sample-question">
          <p id="sample-question" className="mb-2 text-[15px] font-semibold text-text">
            What is wrong with it? {!choice && <span className="font-normal text-muted">Tap an answer.</span>}
          </p>
          <div className="grid gap-2">
            {C.options.map(opt => (
              <OptionButton
                key={opt.id}
                label={opt.id.toUpperCase()}
                text={opt.text}
                state={!choice ? 'idle' : opt.id === ANSWER.id ? 'correct' : opt.id === choice ? 'wrong' : 'dim'}
                disabled={Boolean(choice)}
                onClick={() => answer(opt.id)}
              />
            ))}
          </div>
        </div>

        {picked && (
          <div ref={resultRef} tabIndex={-1} className="anim-fade-in space-y-4 border-t border-border pt-4 outline-none">
            <p className="text-[18px]">
              <StatusLine ok={correct}>{correct ? 'You caught it' : 'Not quite'}</StatusLine>
            </p>

            {!correct && 'why' in picked && picked.why && (
              <p className="text-[15px] leading-relaxed text-text">
                <span className="font-semibold">{picked.id.toUpperCase()} is not it.</span> {picked.why}
              </p>
            )}

            <p className="text-[15px] leading-relaxed text-text">
              {!correct && <span className="font-semibold">The real flaw is {ANSWER.id.toUpperCase()}. </span>}
              {C.explanation}
            </p>

            <div>
              <p className="mb-2 text-[13px] font-semibold text-muted">The fix</p>
              <pre className="overflow-x-auto rounded-control border border-border bg-bg p-4 font-mono text-[13px] leading-relaxed text-text" tabIndex={0} aria-label="Fixed query">
                <code>{C.fixedQuery}</code>
              </pre>
            </div>

            <div className="sticky bottom-3 md:static">
              {/* Only drawn after a tap, so reading the player's own date here is safe. */}
              <a href={isBeforeLaunch(localDate(new Date(), browserTimeZone())) ? '#early-access' : '/today'} className={buttonClass({ size: 'lg', className: 'w-full sm:w-auto' })}>
                Get one of these every day
                <ArrowIcon />
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
