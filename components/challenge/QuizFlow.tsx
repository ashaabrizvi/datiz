'use client'
import { useEffect, useRef, useState } from 'react'
import { Button, buttonClass } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { AlertIcon, ArrowIcon, StatusLine } from '@/components/ui/Icons'
import { OptionButton, type OptionState } from './OptionButton'
import { TRACKS } from '@/lib/constants'
import { AI_EXPLAIN_LIVE } from '@/lib/features'
import { hintWords } from '@/lib/practice'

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
  /** The last unanswered question: the button leads to the score. */
  isLast?: boolean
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

export function QuizFlow({ challenge, isLast, onResult, submit, explain }: Props) {
  const [selected, setSelected] = useState<number | null>(null)
  const [checking, setChecking] = useState(false)
  const [result, setResult] = useState<SubmitResult | null>(null)
  const [error, setError] = useState('')
  const [showHint, setShowHint] = useState(false)
  const [aiText, setAiText] = useState('')
  const [aiState, setAiState] = useState<'idle' | 'loading' | 'done' | 'error'>('idle')
  const startTime = useRef(0)
  const resultRef = useRef<HTMLElement>(null)

  useEffect(() => {
    startTime.current = now()
  }, [])

  // Move focus to the result so keyboard and screen reader users land on the feedback.
  useEffect(() => {
    if (result) resultRef.current?.focus()
  }, [result])

  const track = TRACKS[challenge.track as keyof typeof TRACKS]
  const hintTags = (challenge.tags ?? []).filter(t => !GENERIC_TAGS.has(t))
  const hasCode = Boolean(challenge.code_snippet)
  const readOn = hasCode ? 'Read the code line by line before you pick.' : 'Read every option to the end before you pick.'
  const hint = hintTags.length
    ? `Look closely at ${hintWords(hintTags)}. ${readOn}`
    : hasCode
      ? 'Read the code line by line and ask what each part really does.'
      : 'Read every option to the end and ask what each one really does.'

  // One tap answers. If saving fails, the pick stays on screen and can be sent again.
  async function answer(i: number) {
    if (checking || result) return
    setSelected(i)
    setChecking(true)
    setError('')
    try {
      const timeTaken = now() - startTime.current
      const data = submit
        ? await submit(i, timeTaken)
        : await submitToServer(challenge.id, i, timeTaken)
      setResult(data)
      onResult?.(data)
    } catch {
      setError('Your answer is still selected, but we could not save it. Check your connection and try again.')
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
  const pickedOpt = selected !== null ? challenge.options[selected] : null

  return (
    <div className="flex flex-col gap-4">
      {/* Challenge card */}
      <section className="rounded-card border border-border bg-card p-5 sm:p-6" aria-labelledby="challenge-title">
        <div className="mb-3 flex flex-wrap gap-2">
          <Badge>{track?.label ?? challenge.track}</Badge>
          <Badge className="capitalize">{challenge.difficulty}</Badge>
        </div>
        <h2 id="challenge-title" className="font-display text-[24px] leading-snug font-semibold text-text">
          {challenge.title}
        </h2>
        <p className="mt-2 text-[16px] leading-relaxed text-text">{challenge.question}</p>

        {/* Read only code the learner reviews. */}
        {challenge.code_snippet && (
          <div className="mt-4 overflow-hidden rounded-control border border-border">
            <div className="flex items-center justify-between border-b border-border px-4 py-2">
              <span className="font-mono text-[12px] font-semibold text-text">
                {FILE_NAMES[challenge.track] ?? 'code'}
              </span>
              <span className="text-[12px] text-muted">Read only</span>
            </div>
            <pre className="overflow-x-auto bg-bg py-3 font-mono text-[13px] leading-[1.7] text-text" tabIndex={0} aria-label="Code to review">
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

        {/* Options. A tap answers straight away. */}
        <div className="mt-5" role="group" aria-labelledby="answer-label">
          <p id="answer-label" className="mb-2 text-[14px] font-semibold text-text">
            {answered ? 'Your answer' : 'Tap the answer you think is right'}
          </p>
          <div className="flex flex-col gap-2">
            {challenge.options.map((opt, i) => (
              <OptionButton
                key={i}
                label={opt.label}
                text={opt.text}
                state={optionState(i, { selected, answered, correctIx, checking })}
                disabled={answered || checking}
                onClick={() => answer(i)}
              />
            ))}
          </div>
        </div>

        <p className="sr-only" aria-live="polite">{checking ? 'Checking your answer' : ''}</p>

        {error && (
          <div role="alert" className="mt-4 flex flex-col gap-3 rounded-control border border-error p-4 sm:flex-row sm:items-center">
            <p className="flex flex-1 items-start gap-2 text-[15px] text-text">
              <AlertIcon className="mt-0.5 shrink-0 text-error" />
              {error}
            </p>
            {selected !== null && (
              <Button variant="outline" onClick={() => answer(selected)} disabled={checking}>
                Try again
              </Button>
            )}
          </div>
        )}

        {!answered && (
          showHint ? (
            <p className="anim-fade-in mt-4 rounded-control border border-border px-4 py-3 text-[15px] leading-relaxed text-text">
              <span className="font-semibold">Nudge:</span> {hint}
            </p>
          ) : (
            <Button variant="ghost" onClick={() => setShowHint(true)} className="mt-3 -ml-2">
              Need a nudge?
            </Button>
          )
        )}
      </section>

      {/* Result */}
      {result && (
        <section
          ref={resultRef}
          tabIndex={-1}
          aria-labelledby="result-title"
          className="anim-fade-in rounded-card border border-border bg-card p-5 outline-none sm:p-6"
        >
          <h3 id="result-title" className="font-display text-[22px] font-semibold">
            <StatusLine ok={result.is_correct}>
              {result.is_correct ? 'Correct' : 'Not quite'}
            </StatusLine>
          </h3>

          <p className="mt-1 text-[14px] text-muted">
            {result.already_attempted
              ? 'Your first answer to this question was already saved, and that is the one that counts. No new XP.'
              : result.xp_earned > 0
                ? `+${result.xp_earned} XP`
                : 'No XP for this one.'}
          </p>

          {!result.is_correct && pickedOpt && (
            <p className="mt-4 text-[15px] leading-relaxed text-text">
              You picked <span className="font-semibold">{pickedOpt.label}. {pickedOpt.text}</span>
            </p>
          )}
          {!result.is_correct && correctOpt && (
            <p className="mt-2 text-[15px] leading-relaxed text-text">
              Right answer: <span className="font-semibold">{correctOpt.label}. {correctOpt.text}</span>
            </p>
          )}

          {result.explanation && (
            <p className="mt-3 text-[15px] leading-relaxed text-text">
              {!result.is_correct && <span className="font-semibold">Why: </span>}
              {result.explanation}
            </p>
          )}

          {aiState !== 'idle' && (
            <div className="anim-fade-in mt-4 rounded-control border border-border px-4 py-3" aria-live="polite">
              <p className="mb-1 text-[13px] font-semibold text-text">Another way to see it</p>
              {aiState === 'loading' && !aiText && <p className="text-[14px] text-muted">Writing an explanation…</p>}
              {aiState === 'error' && (
                <p className="flex items-start gap-2 text-[14px] text-text">
                  <AlertIcon className="mt-0.5 shrink-0 text-error" />
                  That did not load. Your result is saved. Try again in a moment.
                </p>
              )}
              {aiText && <p className="text-[15px] leading-relaxed whitespace-pre-wrap text-text">{aiText}</p>}
            </div>
          )}

          {AI_EXPLAIN_LIVE && !result.is_correct && (aiState === 'idle' || aiState === 'error') && (
            <Button variant="outline" onClick={nudge} className="mt-4 w-full sm:w-auto">
              Explain it another way
            </Button>
          )}

          {/* Main action. Pinned above the phone nav, inline on wider screens. */}
          <div className="sticky bottom-[calc(72px+env(safe-area-inset-bottom))] mt-5 md:static">
            <a href="/challenge" className={buttonClass({ size: 'lg', className: 'w-full' })}>
              {isLast ? 'See your score' : 'Next question'}
              <ArrowIcon />
            </a>
          </div>
        </section>
      )}
    </div>
  )
}

function optionState(
  i: number,
  { selected, answered, correctIx, checking }: { selected: number | null; answered: boolean; correctIx: number | null; checking: boolean },
): OptionState {
  if (answered) {
    if (i === correctIx) return 'correct'
    if (i === selected) return 'wrong'
    return 'dim'
  }
  if (i === selected) return checking ? 'checking' : 'selected'
  return 'idle'
}

