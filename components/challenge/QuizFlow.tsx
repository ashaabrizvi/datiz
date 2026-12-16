'use client'
import { useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { TRACKS } from '@/lib/constants'

export interface Challenge {
  id: string
  track: string
  difficulty: string
  title: string
  question: string
  code_snippet?: string | null
  options: { label: string; text: string }[]
  tags?: string[] | null
}

export interface SubmitResult {
  is_correct: boolean
  xp_earned: number
  correct_option: number | null
  explanation: string | null
  current_streak?: number
  already_attempted?: boolean
}

type Submit = (selected: number, timeTakenMs: number) => Promise<SubmitResult>
type Explain = (selected: number, onChunk: (text: string) => void) => Promise<void>

interface Props {
  challenge: Challenge
  onResult?: (result: SubmitResult) => void
  /** Overridable for the design preview. Grading always happens on the server in the app. */
  submit?: Submit
  explain?: Explain
}

const FILE_NAMES: Record<string, string> = {
  sql: 'query.sql', python: 'analysis.py', excel: 'formula.xlsx', biz: 'case.md',
}

// Tags that describe the question rather than what to look at.
const GENERIC_TAGS = new Set(['basics', 'advanced', 'interview', 'intermediate', 'beginner'])

const now = () => Date.now()

async function submitToServer(challengeId: string, selected: number, timeTakenMs: number): Promise<SubmitResult> {
  const res = await fetch('/api/challenge/submit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      challenge_id: challengeId,
      selected_option: selected,
      time_taken_ms: timeTakenMs,
      tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    }),
  })
  const data = await res.json().catch(() => null)
  if (!res.ok || !data) throw new Error('submit failed')
  return data
}

async function explainFromServer(challengeId: string, selected: number, onChunk: (t: string) => void) {
  const res = await fetch('/api/explain', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ challenge_id: challengeId, selected_option: selected }),
  })
  if (!res.ok || !res.body) throw new Error('explain failed')
  const reader = res.body.getReader()
  const decoder = new TextDecoder()
  while (true) {
    const { done, value } = await reader.read()
    if (done) break
    onChunk(decoder.decode(value))
  }
}

export function QuizFlow({ challenge, onResult, submit, explain }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [error, setError] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [aiText, setAiText] = useState('')
  const [aiState, setAiState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const startTime = useRef(0)

  useEffect(() => {
    startTime.current = now()
  }, [])

  const track = TRACKS[challenge.track as keyof typeof TRACKS]
  const hintTags = (challenge.tags ?? []).filter(t => !GENERIC_TAGS.has(t)).map(t => t.replace(/-/g, ' '))
  const hint = hintTags.length
    ? `Look closely at ${hintTags.join(' and ')}. Read the code line by line before you pick.`
    : 'Read the code line by line and ask what each part really does.'

  async function check() {
    if (selected === null || checking) return
    setChecking(true)
    setError('')
    try {
      const timeTaken = now() - startTime.current
      const data = submit
        ? await submit(selected, timeTaken)
        : await submitToServer(challenge.id, selected, timeTaken)
      setResult(data)
      onResult?.(data)
    } catch {
      setError('We could not save your answer. Please try again.')
    } finally {
      setChecking(false)
    }
  }

  async function nudge() {
    if (selected === null) return
    setAiState('loading')
    setAiText('')
    try {
      const onChunk = (t: string) => setAiText(prev => prev + t)
      if (explain) await explain(selected, onChunk)
      else await explainFromServer(challenge.id, selected, onChunk)
      setAiState('done')
    } catch {
      setAiState('error')
    }
  }

  const answered = result !== null
  const correctIx = result?.correct_option ?? null
  const correctOpt = correctIx !== null ? challenge.options[correctIx] : null

  return (
    <div className="flex flex-col gap-4">
      {/* Challenge card */}
      <section className="rounded-card border border-border bg-card p-5 shadow-card sm:p-6" aria-labelledby="challenge-title">
        <div className="mb-3 flex flex-wrap gap-2">
          <span className="rounded-full bg-chip-bg px-3 py-1 text-[12px] font-semibold text-chip-text">
            {track?.label ?? challenge.track}
          </span>
          <span className="rounded-full bg-chip-bg px-3 py-1 text-[12px] font-semibold text-chip-text capitalize">
            {challenge.difficulty}
          </span>
        </div>
        <h2 id="challenge-title" className="font-display text-[24px] leading-snug font-semibold text-text">
          {challenge.title}
        </h2>
        <p className="mt-2 text-[15px] leading-relaxed text-text">{challenge.question}</p>

        {/* Query editor panel. Read only in Phase 0: the learner reviews this code. */}
        {challenge.code_snippet && (
          <div className="mt-4 overflow-hidden rounded-2xl border border-border">
            <div className="flex items-center justify-between bg-panel-header px-4 py-2">
              <span className="font-mono text-[12px] font-semibold text-text">
                {FILE_NAMES[challenge.track] ?? 'code'}
              </span>
              <span className="text-[12px] text-muted">Read only</span>
            </div>
            <pre className="overflow-x-auto bg-bg py-3 font-mono text-[13px] leading-[1.7] text-text">
              <code className="grid grid-cols-[auto_1fr]">
                {challenge.code_snippet.split('\n').map((line, i) => (
                  <span key={i} className="contents">
                    <span className="select-none pr-4 pl-4 text-right text-muted" aria-hidden="true">{i + 1}</span>
                    <span className="pr-4 whitespace-pre">{line || ' '}</span>
                  </span>
                ))}
              </code>
            </pre>
          </div>
        )}

        {/* Options */}
        <fieldset className="mt-5" disabled={answered}>
          <legend className="mb-2 text-[14px] font-semibold text-text">Your answer</legend>
          <div className="flex flex-col gap-2">
            {challenge.options.map((opt, i) => {
              const isPicked = selected === i
              const isAnswer = answered && correctIx === i
              const tone = isAnswer
                ? 'border-success-text bg-success-bg'
                : isPicked
                  ? 'border-accent bg-chip-bg'
                  : 'border-border bg-card hover:border-accent'
              return (
                <label
                  key={i}
                  className={`flex cursor-pointer items-start gap-3 rounded-2xl border px-4 py-3 text-[15px] text-text has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent ${tone} ${answered ? 'cursor-default' : ''}`}
                >
                  <input
                    type="radio"
                    name="answer"
                    className="sr-only"
                    checked={isPicked}
                    onChange={() => setSelected(i)}
                  />
                  <span
                    aria-hidden="true"
                    className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${isPicked ? 'border-accent' : 'border-muted'}`}
                  >
                    {isPicked && <span className="h-2.5 w-2.5 rounded-full bg-accent" />}
                  </span>
                  <span className="flex-1">
                    <span className="mr-1.5 font-mono text-[13px] font-semibold text-muted">{opt.label}.</span>
                    {opt.text}
                    {isAnswer && <span className="ml-2 font-semibold text-success-text">✓ Correct answer</span>}
                    {answered && isPicked && !isAnswer && <span className="ml-2 font-semibold text-muted">Your pick</span>}
                  </span>
                </label>
              )
            })}
          </div>
        </fieldset>

        {showHint && !answered && (
          <p className="anim-fade-in mt-4 rounded-2xl bg-panel-header px-4 py-3 text-[14px] leading-relaxed text-text">
            <span aria-hidden="true">💡 </span><span className="font-semibold">Nudge:</span> {hint}
          </p>
        )}

        {!answered && (
          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            <Button variant="secondary" size="lg" onClick={() => setShowHint(true)} disabled={showHint} className="sm:flex-1">
              Need a nudge?
            </Button>
            <Button size="lg" onClick={check} disabled={selected === null || checking} className="sm:flex-1">
              {checking ? 'Checking…' : 'Check answer'}
            </Button>
          </div>
        )}

        {error && (
          <p role="alert" className="mt-3 text-[14px] text-text">
            <span aria-hidden="true">⚠ </span>{error}
          </p>
        )}
      </section>

      {/* Result card */}
      {result && (
        <section
          role="status"
          className={`anim-fade-in rounded-card border p-5 sm:p-6 ${result.is_correct ? 'border-transparent bg-success-bg' : 'border-border bg-card shadow-card'}`}
        >
          {result.is_correct ? (
            <p className="font-display text-[20px] font-semibold text-success-text">
              <span aria-hidden="true">✓ </span>Nice work. Clean answer.
            </p>
          ) : (
            <p className="font-display text-[20px] font-semibold text-text">
              <span aria-hidden="true">↺ </span>Not this one. Good catch to learn from.
            </p>
          )}

          <p className="mt-1 text-[14px] text-muted">
            {result.already_attempted
              ? 'You answered this one before, so no new XP.'
              : result.xp_earned > 0
                ? `+${result.xp_earned} XP. Your streak is safe for today.`
                : 'Your streak is safe for today.'}
          </p>

          {!result.is_correct && correctOpt && (
            <p className="mt-3 text-[15px] text-text">
              The answer is <span className="font-semibold">{correctOpt.label}. {correctOpt.text}</span>
            </p>
          )}

          {result.explanation && (
            <p className="mt-3 text-[15px] leading-relaxed text-text">{result.explanation}</p>
          )}

          {aiState !== 'idle' && (
            <div className="anim-fade-in mt-4 rounded-2xl bg-panel-header px-4 py-3">
              <p className="mb-1 text-[13px] font-semibold text-text">A second explanation</p>
              {aiState === 'loading' && !aiText && <p className="text-[14px] text-muted">Thinking…</p>}
              {aiState === 'error' && <p className="text-[14px] text-text">That did not load. Try again in a moment.</p>}
              {aiText && <p className="text-[14px] leading-relaxed whitespace-pre-wrap text-text">{aiText}</p>}
            </div>
          )}

          <div className="mt-5 flex flex-col gap-3 sm:flex-row">
            {!result.is_correct && aiState === 'idle' && (
              <Button variant="secondary" size="lg" onClick={nudge} className="sm:flex-1">
                Need a nudge?
              </Button>
            )}
            <a href="/challenge" className="inline-flex h-[50px] items-center justify-center rounded-full bg-accent px-6 text-[15px] font-semibold text-on-accent hover:opacity-90 sm:flex-1">
              Next challenge
            </a>
          </div>
        </section>
      )}
    </div>
  )
}
