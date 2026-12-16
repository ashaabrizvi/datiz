'use client'
import { useState } from 'react'
import { FIRST_CHALLENGE as C, checkFirstChallenge } from '@/lib/firstChallenge'
import { trackOnce } from '@/lib/analytics/client'

type Result = 'idle' | 'correct' | 'wrong'

export function FirstChallenge() {
  const [choice, setChoice] = useState<string | null>(null)
  const [result, setResult] = useState<Result>('idle')
  const [tries, setTries] = useState(0)
  const [showHint, setShowHint] = useState(false)

  function pick(id: string) {
    if (result === 'correct') return
    trackOnce('first_challenge_started')
    setChoice(id)
    if (result === 'wrong') setResult('idle')
  }

  function submit(e: React.FormEvent) {
    e.preventDefault()
    if (!choice) return
    const ok = checkFirstChallenge(choice)
    setTries(t => t + 1)
    setResult(ok ? 'correct' : 'wrong')
    if (ok) trackOnce('first_challenge_solved', { tries: tries + 1 })
  }

  const solved = result === 'correct'

  return (
    <div className="overflow-hidden rounded-(--radius-card) border border-(--color-border) bg-(--color-bg-card) text-left">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-(--color-border) bg-(--color-bg-elevated) px-5 py-3">
        <span className="font-(family-name:--font-mono) text-[11px] uppercase tracking-[0.12em] text-(--color-text-muted)">
          {C.track} · {C.type} · {C.difficulty}
        </span>
        <span className="font-(family-name:--font-mono) text-[11px] text-(--color-gold)">About 60 seconds</span>
      </div>

      <form onSubmit={submit} className="space-y-4 p-5 sm:p-6">
        <p className="text-[15px] leading-relaxed">{C.prompt}</p>

        <p className="font-(family-name:--font-mono) text-[12px] text-(--color-text-muted)">
          Table <span className="text-(--color-gold)">{C.table.name}</span>({C.table.columns.join(', ')})
        </p>

        <div>
          <p className="mb-2 font-(family-name:--font-mono) text-[11px] uppercase tracking-[0.12em] text-(--color-text-muted)">AI wrote</p>
          <pre className="overflow-x-auto rounded-lg border border-(--color-border) bg-(--color-bg) p-4 font-(family-name:--font-mono) text-[13px] leading-relaxed">
            <code>{C.aiQuery}</code>
          </pre>
        </div>

        <fieldset disabled={solved}>
          <legend className="mb-3 text-[14px] font-medium">What is wrong with it?</legend>
          <div className="grid gap-2">
            {C.options.map(opt => {
              const selected = choice === opt.id
              const mark =
                selected && result === 'correct' ? 'correct' : selected && result === 'wrong' ? 'wrong' : null
              return (
                <label
                  key={opt.id}
                  className={[
                    'flex cursor-pointer items-start gap-3 rounded-lg border px-4 py-3 text-[14px] transition-colors',
                    'has-[:focus-visible]:outline has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-(--color-gold)',
                    mark === 'correct'
                      ? 'border-(--color-correct) bg-[rgba(110,175,138,0.08)]'
                      : mark === 'wrong'
                        ? 'border-(--color-wrong) bg-[rgba(175,110,110,0.08)]'
                        : selected
                          ? 'border-(--color-gold) bg-(--color-bg-elevated)'
                          : 'border-(--color-border) bg-(--color-bg-elevated) hover:border-(--color-text-muted)',
                  ].join(' ')}
                >
                  <input
                    type="radio"
                    name="answer"
                    value={opt.id}
                    checked={selected}
                    onChange={() => pick(opt.id)}
                    className="mt-1 accent-(--color-gold)"
                  />
                  <span className="flex-1">
                    <span className="mr-2 font-(family-name:--font-mono) text-[12px] uppercase text-(--color-text-muted)">{opt.id}.</span>
                    {opt.text}
                  </span>
                  {mark && (
                    <span className={`font-(family-name:--font-mono) text-[12px] ${mark === 'correct' ? 'text-(--color-correct)' : 'text-(--color-wrong)'}`}>
                      {mark === 'correct' ? '✓ Correct' : '✗ Not this'}
                    </span>
                  )}
                </label>
              )
            })}
          </div>
        </fieldset>

        {!solved && (
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="submit"
              disabled={!choice}
              className="rounded-(--radius-card) bg-(--color-gold) px-6 py-3 text-[14px] font-medium text-(--color-bg) transition-opacity hover:opacity-85 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Check answer
            </button>
            {result === 'wrong' && !showHint && (
              <button type="button" onClick={() => setShowHint(true)} className="text-[13px] text-(--color-gold) underline-offset-4 hover:underline">
                Show a hint
              </button>
            )}
          </div>
        )}

        <div aria-live="polite">
          {result === 'wrong' && (
            <p className="text-[14px] text-(--color-text-muted)">
              Not quite. Pick another option and check again.
              {showHint && <span className="mt-2 block text-(--color-text)">Hint: {C.hint}</span>}
            </p>
          )}
          {solved && (
            <div className="space-y-4 border-t border-(--color-border) pt-4">
              <p className="text-[15px] font-medium text-(--color-correct)">
                ✓ You caught it{tries === 1 ? ' on the first try' : ''}.
              </p>
              <p className="text-[14px] leading-relaxed text-(--color-text-muted)">{C.explanation}</p>
              <div>
                <p className="mb-2 font-(family-name:--font-mono) text-[11px] uppercase tracking-[0.12em] text-(--color-text-muted)">Fixed query</p>
                <pre className="overflow-x-auto rounded-lg border border-(--color-correct)/40 bg-(--color-bg) p-4 font-(family-name:--font-mono) text-[13px] leading-relaxed">
                  <code>{C.fixedQuery}</code>
                </pre>
              </div>
              <a href="#early-access" className="inline-block text-[14px] text-(--color-gold) underline-offset-4 hover:underline">
                Get one of these every day. Join early access →
              </a>
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
