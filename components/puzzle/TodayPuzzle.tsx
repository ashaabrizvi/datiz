'use client'
import Link from 'next/link'
import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import { track, trackOnce } from '@/lib/analytics/client'
import { recordPlayDay } from '@/lib/analytics/playDays'
import { localDate } from '@/lib/puzzles/date'
import { loadResult, localStreak, localWins, markSignupFromWin, saveResult, takeSignupFromWin } from '@/lib/puzzles/localStore'
import { resultWords, shareText } from '@/lib/puzzles/share'
import { copyText } from '@/lib/share/copy'
import type { AnswerResult, OptionId, PastPuzzle, PublicPuzzle } from '@/lib/puzzles/types'
import type { ReminderState } from '@/lib/reminder/server'
import { OptionButton, type OptionState } from '@/components/challenge/OptionButton'
import { Badge } from '@/components/ui/Badge'
import { ReminderOffer } from '@/components/reminder/ReminderOffer'
import { useCard } from '@/components/share/useCard'
import { buttonClass } from '@/components/ui/Button'
import { AlertIcon, CheckIcon, StatusLine } from '@/components/ui/Icons'
import { MorePuzzles, type Played } from './PastPuzzles'
import { browserTimeZone, useLearnerDay } from './useLearnerDay'
import { CodeBlock, Countdown, QuietTimer, Reveal, TableList } from './parts'

type Phase = 'idle' | 'checking' | 'error' | 'done'

/** Wall clock time. Kept outside components so render stays pure. */
function nowMs(): number {
  return Date.now()
}

const noSubscribe = () => () => {}
function canUseWebShare(): boolean {
  return typeof navigator !== 'undefined' && typeof navigator.share === 'function'
}

function prettyDate(date: string): string {
  const d = new Date(`${date}T12:00:00Z`)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', timeZone: 'UTC' })
}

export interface TodayPuzzleProps {
  puzzle: PublicPuzzle
  /** False when there is no puzzle for the learner's date yet and the latest earlier one is shown. */
  isToday: boolean
  /** 'past' is a puzzle opened from the last 7 days: no streak, no countdown. */
  mode?: 'today' | 'past'
  /** The date the server picked for. */
  date: string
  signedIn: boolean
  /** Signed in learners who already answered: their scored result. */
  prior: AnswerResult | null
  /** The last 7 days, offered after answering. */
  past?: PastPuzzle[]
  played?: Played
  siteUrl: string
  /** Signed in learners, when the daily email is live: whether they get it. */
  reminder?: ReminderState | null
  /** The answer, folded away, for people who only want to read it. Gone once they have answered. */
  answerFold?: React.ReactNode
  /** Where answers go. The dev preview points this at a failing URL to show the error state. */
  answerUrl?: string
}

const NO_PAST: PastPuzzle[] = []
const NOT_PLAYED: Played = {}

export function TodayPuzzle({ puzzle, isToday, mode = 'today', date, signedIn, prior, past = NO_PAST, played = NOT_PLAYED, siteUrl, reminder = null, answerFold, answerUrl = '/api/puzzle/answer' }: TodayPuzzleProps) {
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

  // Use the learner's own date. After answering, pick up the next puzzle at midnight,
  // but never swap the puzzle while someone is still solving it.
  useLearnerDay(date, phase === 'done' && mode === 'today')

  // On first view: start the timer and restore an earlier answer.
  useEffect(() => {
    const tz = browserTimeZone()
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
  }, [isToday, prior, puzzle.number, signedIn])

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
      const today = localDate(new Date(), tz)
      track('puzzle_answered', {
        puzzle: puzzle.number,
        correct: r.correct,
        late: Boolean(r.late),
        signed_in: Boolean(r.signedIn),
        ...(secs !== null ? { seconds: secs } : {}),
        ...recordPlayDay(today),
      })

      if (r.signedIn) {
        setStreak(r.streak ?? 0)
      } else {
        saveResult({ date: today, seconds: secs, result: r, ...(r.late ? { late: true } : {}) })
        // The answer to today's puzzle counts even when browser storage is blocked.
        setStreak(r.late ? localStreak(today) : Math.max(1, localStreak(today)))
        if (mode === 'today' && r.correct && localWins() >= 1) {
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
      {!isToday && mode === 'today' && (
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
            {mode === 'past' && <span className="text-[13px] text-muted">{prettyDate(puzzle.publishDate)}</span>}
          </div>
          {/* Hidden when an earlier answer is shown, since nothing was timed on this visit. */}
          {(phase !== 'done' || stoppedAt !== null) && <QuietTimer startedAt={startedAt} stoppedAt={phase === 'done' ? stoppedAt : null} />}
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

              <Reveal explanation={result.explanation} fixedQuery={result.fixedQuery} whyAi={result.whyAi} />
            </div>
          )}
        </div>
      </article>

      {phase !== 'done' && answerFold}

      {phase === 'done' && result && (
        <SolvedPanel
          puzzle={puzzle}
          correct={result.correct}
          seconds={seconds}
          streak={mode === 'past' ? 0 : streak}
          mode={mode}
          late={Boolean(result.late)}
          siteUrl={siteUrl}
          signedIn={result.signedIn || signedIn}
          showSignup={showSignup}
          reminder={mode === 'today' ? reminder : null}
        />
      )}
      {phase === 'done' && <MorePuzzles puzzles={past} signedIn={signedIn} played={played} except={puzzle.number} late={Boolean(result?.late)} />}
    </div>
  )
}

function SolvedPanel({ puzzle, correct, seconds, streak, mode, late, siteUrl, signedIn, showSignup, reminder }: {
  puzzle: PublicPuzzle
  correct: boolean
  seconds: number | null
  streak: number
  mode: 'today' | 'past'
  late: boolean
  siteUrl: string
  signedIn: boolean
  showSignup: boolean
  reminder: ReminderState | null
}) {
  const [copied, setCopied] = useState(false)
  const [copyFailed, setCopyFailed] = useState(false)
  const canShare = useSyncExternalStore(noSubscribe, canUseWebShare, () => false)
  const number = puzzle.number
  const { card } = useCard({
    number,
    prompt: puzzle.prompt,
    aiQuery: puzzle.aiQuery,
    host: new URL(siteUrl).host,
    result: { correct, seconds, streak },
  })

  async function share() {
    const text = shareText({ number, correct, seconds, streak, siteUrl, ...(mode === 'past' ? { path: `/puzzle/${number}` } : {}) })
    if (canShare) {
      track('share_clicked', { puzzle: number, method: 'share' })
      try {
        // With the image where the phone allows it, otherwise the text alone.
        const files = card && navigator.canShare?.({ files: [card.file] }) ? { files: [card.file] } : {}
        await navigator.share({ text, ...files })
        return
      } catch (e) {
        if (e instanceof Error && e.name === 'AbortError') return
      }
    }
    track('share_clicked', { puzzle: number, method: 'copy' })
    const ok = await copyText(text)
    setCopyFailed(!ok)
    if (!ok) return
    setCopied(true)
    window.setTimeout(() => setCopied(false), 2500)
  }

  return (
    <section aria-labelledby="tomorrow-heading" className="space-y-4 rounded-card border border-border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="tomorrow-heading" className="font-display text-[22px] font-semibold text-text">
            {mode === 'past' ? 'Share this one' : 'Come back tomorrow'}
          </h2>
          <p className="mt-1 text-[15px] text-muted">
            {mode === 'past' ? (
              <>A new puzzle comes out every day. <Link href="/today" className="font-semibold text-accent underline underline-offset-4">Go to today&apos;s puzzle</Link></>
            ) : (
              <>Next puzzle in <Countdown /></>
            )}
          </p>
          {late && <p className="mt-1 text-[15px] text-muted">This answer came after the puzzle&apos;s own day, so it does not change your streak or earn XP.</p>}
        </div>
        {streak > 0 && (
          <p className="text-[15px] text-text">
            <span className="font-semibold text-streak">{streak} day</span> streak
          </p>
        )}
      </div>

      {showSignup && !signedIn && (
        <div className="rounded-control border border-border bg-bg p-4">
          <p className="text-[15px] font-semibold text-text">Want your streak on every device?</p>
          <p className="mt-1 text-[15px] leading-relaxed text-muted">
            Your results are saved in this browser only. With a free account, a new streak starts the day you join and works on every device.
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

      {signedIn && reminder && <ReminderOffer initial={reminder} />}

      {card && (
        // eslint-disable-next-line @next/next/no-img-element -- a local blob, nothing to optimise
        <img
          src={card.url}
          alt={`Your card for puzzle ${number}. It shows the question, not the answer. ${resultWords({ correct, seconds, streak })}`}
          width={1080}
          height={1350}
          className="anim-fade-in h-auto w-full max-w-[300px] rounded-control border border-border"
        />
      )}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <button type="button" onClick={share} className={buttonClass({ size: 'lg', className: 'w-full sm:w-auto' })}>
          {copied ? <><CheckIcon /> Copied</> : canShare ? 'Share your result' : 'Copy result text'}
        </button>
        {card && (
          <a
            href={card.url}
            download={card.file.name}
            onClick={() => track('share_clicked', { puzzle: number, method: 'save' })}
            className={buttonClass({ variant: 'outline', size: 'lg', className: 'w-full sm:w-auto' })}
          >
            Save image
          </a>
        )}
      </div>
      <p className={copyFailed ? 'text-[15px] text-text' : 'sr-only'} role="status">
        {copyFailed ? 'Could not copy. Try again.' : copied ? 'Result copied' : ''}
      </p>
    </section>
  )
}
