'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { track, trackOnce } from '@/lib/analytics/client'
import { localDate } from '@/lib/puzzles/date'
import { loadResult, localStreak, localWins, markSignupFromWin, saveResult, takeSignupFromWin } from '@/lib/puzzles/localStore'
import { shareText } from '@/lib/puzzles/share'
import type { AnswerResult, OptionId, PublicPuzzle } from '@/lib/puzzles/types'
import { OptionButton, type OptionState } from '@/components/challenge/OptionButton'
import { Badge } from '@/components/ui/Badge'
import { buttonClass } from '@/components/ui/Button'
import { AlertIcon, ArrowIcon, CheckIcon, StatusLine } from '@/components/ui/Icons'
import { CodeBlock, Countdown, QuietTimer, TableList } from './parts'

type Phase = 'idle' | 'checking' | 'error' | 'done'

const TZ_COOKIE = 'datiz_tz'

/** Wall clock time. Kept outside components so render stays pure. */
function nowMs(): number {
  return Date.now()
}

const noSubscribe = () => () => {}
function canUseWebShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

function browserTimeZone(): string {
  try {
    return Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC'
  } catch {
    return 'UTC'
  }
}

function readCookie(name: string): string | null {
  try {
    const hit = document.cookie.split('; ').find(c => c.startsWith(`${name}=`))
    return hit ? decodeURIComponent(hit.slice(name.length + 1)) : null
  } catch {
    return null
  }
}

function prettyDate(date: string): string {
  const d = new Date(`${date}T12:00:00Z`)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export interface TodayPuzzleProps {
  puzzle: PublicPuzzle
  /** False when there is no puzzle for the learner's date yet and the latest earlier one is shown. */
  isToday: boolean
  /** The date the server picked for. */
  date: string
  signedIn: boolean
  /** Signed in learners who already answered: their scored result. */
  prior: AnswerResult | null
  siteUrl: string
  /** Where answers go. The dev preview points this at a failing URL to show the error state. */
  answerUrl?: string
}

export function TodayPuzzle({ puzzle, isToday, date, signedIn, prior, siteUrl, answerUrl = '/api/puzzle/answer' }: TodayPuzzleProps) {
  const router = useRouter()
  const [phase, setPhase] = useState<Phase>(prior ? 'done' : 'idle')
  const [choice, setChoice] = useState<OptionId | null>(prior?.selected ?? null)
  const [result, setResult] = useState<AnswerResult | null>(prior)
  const [seconds, setSeconds] = useState<number | null>(null)
  const [streak, setStreak] = useState<number>(prior?.streak ?? 0)
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [stoppedAt, setStoppedAt] = useState<number | null>(null)
  const [showSignup, setShowSignup] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  // On first view: start the timer, restore an earlier answer, and make sure
  // the server picked the puzzle with this learner's time zone.
  useEffect(() => {
    const tz = browserTimeZone()
    if (readCookie(TZ_COOKIE) !== tz) {
      try {
        document.cookie = `${TZ_COOKIE}=${encodeURIComponent(tz)}; path=/; max-age=31536000; samesite=lax`
      } catch {}
      if (localDate(new Date(), tz) !== date) router.refresh()
    }

    // Browser storage is an outside system: read it once on mount.
    const restore = () => {
      const today = localDate(new Date(), tz)
      if (!signedIn && !prior) {
        const saved = loadResult(puzzle.number)
        if (saved) {
          setResult(saved.result)
          setChoice(saved.result.selected)
          setSeconds(saved.seconds)
          setPhase('done')
        }
        setStreak(localStreak(today))
      }
      setStartedAt(nowMs())
    }
    restore()
    if (signedIn && takeSignupFromWin()) track('signup_after_win', { puzzle: puzzle.number })
    trackOnce('puzzle_viewed', { puzzle: puzzle.number, today: isToday })
  }, [date, isToday, prior, puzzle.number, router, signedIn])

  useEffect(() => {
    if (phase === 'done' && result && !prior) resultRef.current?.focus()
    if (phase === 'error') errorRef.current?.focus()
  }, [phase, result, prior])

  async function answer(id: OptionId) {
    if (phase === 'checking' || phase === 'done') return
    setChoice(id)
    setPhase('checking')
    setError(null)
    const tz = browserTimeZone()
    try {
      const res = await fetch(answerUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ number: puzzle.number, selected: id, tz }),
      })
      const data = await res.json().catch(() => null)
      if (!res.ok || !data || data.error) throw new Error(data?.error ?? 'Could not check your answer.')
      const r = data as AnswerResult
      const end = nowMs()
      const secs = startedAt !== null ? Math.round((end - startedAt) / 1000) : null
      setStoppedAt(end)
      setSeconds(secs)
      setResult(r)
      setChoice(r.selected)
      setPhase('done')
      track('puzzle_answered', { puzzle: puzzle.number, correct: r.correct, ...(secs !== null ? { seconds: secs } : {}) })

      if (r.signedIn) {
        setStreak(r.streak ?? 0)
      } else {
        const today = localDate(new Date(), tz)
        saveResult({ date: today, seconds: secs, result: r })
        setStreak(Math.max(1, localStreak(today)))
        if (r.correct && localWins() >= 1) {
          setShowSignup(true)
          trackOnce('signup_prompt_shown', { puzzle: puzzle.number })
        }
      }
    } catch (e) {
      setError(e instanceof Error && e.message ? e.message : 'Could not check your answer.')
      setPhase('error')
    }
  }

  const answerId = result?.correctOption ?? null
  function stateFor(id: OptionId): OptionState {
    if (phase === 'done' && result) {
      if (id === answerId) return 'correct'
      if (id === choice) return 'wrong'
      return 'dim'
    }
    if (phase === 'checking') return id === choice ? 'checking' : 'idle'
    if (phase === 'error') return id === choice ? 'selected' : 'idle'
    return 'idle'
  }

  return (
    <div className="space-y-5">
      {!isToday && (
        <p className="flex items-start gap-2 rounded-card border border-border bg-card px-4 py-3 text-[15px] text-text">
          <AlertIcon className="mt-0.5 shrink-0 text-muted" />
          <span>
            <span className="font-semibold">No new puzzle yet today.</span> This is the latest one, puzzle {puzzle.number} from {prettyDate(puzzle.publishDate)}.
          </span>
        </p>
      )}

      <article className="overflow-hidden rounded-card border border-border bg-card" aria-labelledby="puzzle-title">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border px-5 py-3">
          <div className="flex flex-wrap items-center gap-2">
            <h1 id="puzzle-title" className="text-[15px] font-semibold text-text">Puzzle {puzzle.number}</h1>
            <Badge className="capitalize">{puzzle.difficulty}</Badge>
            <Badge>SQL</Badge>
          </div>
          <QuietTimer startedAt={startedAt} stoppedAt={phase === 'done' ? (stoppedAt ?? startedAt) : null} />
        </div>

        <div className="space-y-4 p-5 sm:p-6">
          <h2 className="font-display text-[22px] leading-tight font-semibold text-text">{puzzle.title}</h2>
          <p className="text-[16px] leading-relaxed text-text">{puzzle.prompt}</p>
          <TableList tables={puzzle.tables} />

          <div>
            <p className="mb-2 text-[13px] font-semibold text-muted">The AI wrote</p>
            <CodeBlock code={puzzle.aiQuery} label="Query the AI wrote" />
          </div>

          <div role="group" aria-labelledby="puzzle-question">
            <p id="puzzle-question" className="mb-2 text-[16px] font-semibold text-text">
              What is wrong with it?{' '}
              {phase === 'idle' && <span className="font-normal text-muted">Tap an answer.</span>}
            </p>
            <div className="grid gap-2">
              {puzzle.options.map(opt => (
                <OptionButton
                  key={opt.id}
                  label={opt.id.toUpperCase()}
                  text={opt.text}
                  state={stateFor(opt.id)}
                  disabled={phase === 'checking' || phase === 'done'}
                  onClick={() => answer(opt.id)}
                />
              ))}
            </div>
          </div>

          {phase === 'error' && (
            <div ref={errorRef} tabIndex={-1} role="alert" className="space-y-3 rounded-control border-2 border-error p-4 outline-none">
              <p className="flex items-start gap-2 text-[15px] text-text">
                <AlertIcon className="mt-0.5 shrink-0 text-error" />
                <span>
                  <span className="font-semibold">{error ?? 'Could not check your answer.'}</span> Your pick, {choice?.toUpperCase()}, is kept. Check your connection and try again.
                </span>
              </p>
              <div className="sticky bottom-3 md:static">
                <button type="button" onClick={() => choice && answer(choice)} className={buttonClass({ size: 'lg', className: 'w-full sm:w-auto' })}>
                  Try again
                </button>
              </div>
            </div>
          )}

          {phase === 'done' && result && (
            <div ref={resultRef} tabIndex={-1} className="anim-fade-in space-y-5 border-t border-border pt-5 outline-none" aria-labelledby="puzzle-result">
              <div>
                <p id="puzzle-result" className="text-[19px]">
                  <StatusLine ok={result.correct}>{result.correct ? 'You caught it' : 'Not this time'}</StatusLine>
                </p>
                {!result.correct && (
                  <p className="mt-1 text-[15px] text-text">
                    You picked {result.selected.toUpperCase()}. The bug is {result.correctOption.toUpperCase()}.
                  </p>
                )}
              </div>

              <section aria-labelledby="bug-heading">
                <h3 id="bug-heading" className="mb-1 text-[13px] font-semibold text-muted">The bug</h3>
                <p className="text-[15px] leading-relaxed text-text">{result.explanation}</p>
              </section>

              <section aria-labelledby="fix-heading">
                <h3 id="fix-heading" className="mb-2 text-[13px] font-semibold text-muted">The fix</h3>
                <CodeBlock code={result.fixedQuery} label="Fixed query" />
              </section>

              <section aria-labelledby="why-heading">
                <h3 id="why-heading" className="mb-1 text-[13px] font-semibold text-muted">Why AI makes this mistake</h3>
                <p className="text-[15px] leading-relaxed text-text">{result.whyAi}</p>
              </section>
            </div>
          )}
        </div>
      </article>

      {phase === 'done' && result && (
        <SolvedPanel
          number={puzzle.number}
          correct={result.correct}
          seconds={seconds}
          streak={streak}
          siteUrl={siteUrl}
          signedIn={result.signedIn || signedIn}
          showSignup={showSignup}
        />
      )}
    </div>
  )
}

function SolvedPanel({ number, correct, seconds, streak, siteUrl, signedIn, showSignup }: {
  number: number
  correct: boolean
  seconds: number | null
  streak: number
  siteUrl: string
  signedIn: boolean
  showSignup: boolean
}) {
  const [copied, setCopied] = useState(false)
  const canShare = useSyncExternalStore(noSubscribe, canUseWebShare, () => false)

  async function share() {
    const text = shareText({ number, correct, seconds, streak, siteUrl })
    if (canShare) {
      track('share_clicked', { puzzle: number, method: 'share' })
      try {
        await navigator.share({ text })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    track('share_clicked', { puzzle: number, method: 'copy' })
    try {
      await navigator.clipboard.writeText(text)
    } catch {
      const area = document.createElement('textarea')
      area.value = text
      document.body.appendChild(area)
      area.select()
      try {
        document.execCommand('copy')
      } catch {}
      area.remove()
    }
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2500)
  }

  return (
    <section aria-labelledby="tomorrow-heading" className="space-y-4 rounded-card border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="tomorrow-heading" className="font-display text-[22px] font-semibold text-text">Come back tomorrow</h2>
          <p className="mt-1 text-[15px] text-muted">
            Next puzzle in <Countdown />
          </p>
        </div>
        {streak > 0 && (
          <p className="text-[15px] text-text">
            <span className="font-semibold text-streak">{streak} day</span> streak
          </p>
        )}
      </div>

      {showSignup && !signedIn && (
        <div className="rounded-control border border-border bg-bg p-4">
          <p className="text-[15px] font-semibold text-text">Want to keep your streak?</p>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">
            Your results live in this browser for now. A free account saves your streak and works on every device.
          </p>
          <Link
            href="/signup"
            onClick={() => markSignupFromWin()}
            className={buttonClass({ variant: 'outline', className: 'mt-3' })}
          >
            Create a free account
          </Link>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:gap-5">
        <div className="sticky bottom-3 z-10 order-first md:static">
          <button type="button" onClick={share} className={buttonClass({ size: 'lg', className: 'w-full sm:w-auto' })}>
            {copied ? <><CheckIcon /> Copied</> : canShare ? 'Share your result' : 'Copy your result'}
          </button>
        </div>
        <Link href="/challenge" className="inline-flex min-h-12 items-center gap-2 text-[15px] font-semibold text-accent underline underline-offset-4">
          Practise more challenges <ArrowIcon />
        </Link>
      </div>
      <p className="sr-only" role="status">{copied ? 'Result copied' : ''}</p>
    </section>
  )
}
