import 'server-only'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { ARCHIVE_DAYS, addDays, answersPublicBefore, inArchive, isAnswerPublic, pickForDate, servableUntil } from './date'
import type { RecordOutcome } from './grade'
import { OPTION_IDS, toPublic, type OptionId, type PastPuzzle, type PublicPuzzle, type PuzzleTable, type StoredPuzzle } from './types'

// Puzzles come from Supabase. In local development only, DATIZ_LOCAL_PUZZLES=1
// serves the repo's puzzles instead (drafts included, dates moved so puzzle 14
// is today), so the page can be built and screenshotted without a database.
export function isLocalPuzzleMode(): boolean {
  return process.env.NODE_ENV !== 'production' && process.env.DATIZ_LOCAL_PUZZLES === '1'
}

async function localPuzzles(now: Date): Promise<StoredPuzzle[]> {
  const { SQL_PUZZLES } = await import('@/puzzles/sql')
  const start = addDays(now.toISOString().slice(0, 10), -13)
  return SQL_PUZZLES.map(p => ({ ...p, status: 'approved' as const, publishDate: addDays(start, p.number - 1) }))
}

// Columns any visitor may read (granted to anon in migration 007). No answer key.
const PUBLIC_COLUMNS = 'puzzle_number, published_at, difficulty, title, question, schema_tables, code_snippet, choices'
// Server only: includes the key, explanation and fix.
const FULL_COLUMNS = `id, status, bug_type, options, explanation, fixed_query, why_ai, ${PUBLIC_COLUMNS}`

interface Row {
  id?: string
  status?: string
  bug_type?: string
  puzzle_number: number
  published_at: string
  difficulty: StoredPuzzle['difficulty']
  title: string
  question: string
  schema_tables: PuzzleTable[] | null
  code_snippet: string
  choices: { text: string }[] | null
  options?: { text: string; is_correct?: boolean }[]
  explanation?: string | null
  fixed_query?: string | null
  why_ai?: string | null
}

function fromRow(r: Row): StoredPuzzle {
  const opts = (r.options ?? r.choices ?? []).slice(0, 4)
  return {
    id: r.id,
    number: r.puzzle_number,
    publishDate: r.published_at,
    difficulty: r.difficulty,
    bugType: (r.bug_type ?? 'or_without_parentheses') as StoredPuzzle['bugType'],
    status: r.status === 'approved' ? 'approved' : 'draft',
    title: r.title,
    prompt: r.question,
    tables: r.schema_tables ?? [],
    aiQuery: r.code_snippet,
    options: opts.map((o, i) => ({
      id: OPTION_IDS[i],
      text: o.text,
      ...('is_correct' in o && o.is_correct ? { correct: true as const } : {}),
    })) as StoredPuzzle['options'],
    explanation: r.explanation ?? '',
    fixedQuery: r.fixed_query ?? '',
    whyAi: r.why_ai ?? '',
  }
}

export interface TodayPuzzle {
  puzzle: PublicPuzzle
  /** False when there is no puzzle for this date yet and an earlier one is shown. */
  isToday: boolean
  /** The learner's date this was picked for. */
  date: string
}

/** Today's puzzle for a time zone, without the answer. Uses the visitor's own (RLS bound) client. */
export async function getTodayPuzzle(tz: string | null, now: Date = new Date()): Promise<TodayPuzzle | null> {
  const date = servableUntil(now, tz)
  if (isLocalPuzzleMode()) {
    const picked = pickForDate(await localPuzzles(now), date)
    return picked ? { puzzle: toPublic(picked.puzzle), isToday: picked.isToday, date } : null
  }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('challenges')
    .select(PUBLIC_COLUMNS)
    .eq('kind', 'puzzle')
    .eq('status', 'approved')
    .lte('published_at', date)
    .order('published_at', { ascending: false })
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`puzzle lookup failed: ${error.code ?? ''} ${error.message}`)
  if (!data) return null
  const p = fromRow(data as unknown as Row)
  return { puzzle: toPublic(p), isToday: p.publishDate === date, date }
}

/** Yesterday's puzzle for a time zone, without the answer. Null when there was none. */
export async function getYesterdayPuzzle(tz: string | null, now: Date = new Date()): Promise<PublicPuzzle | null> {
  const date = addDays(servableUntil(now, tz), -1)
  if (isLocalPuzzleMode()) {
    const p = (await localPuzzles(now)).find(x => x.publishDate === date)
    return p ? toPublic(p) : null
  }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('challenges')
    .select(PUBLIC_COLUMNS)
    .eq('kind', 'puzzle')
    .eq('status', 'approved')
    .eq('published_at', date)
    .limit(1)
    .maybeSingle()
  if (error) throw new Error(`puzzle lookup failed: ${error.code ?? ''} ${error.message}`)
  return data ? toPublic(fromRow(data as unknown as Row)) : null
}

/** The puzzles of the last 7 days, newest first, for the past puzzles list. */
export async function getPastPuzzles(tz: string | null, now: Date = new Date()): Promise<PastPuzzle[]> {
  const today = servableUntil(now, tz)
  if (isLocalPuzzleMode()) {
    return (await localPuzzles(now))
      .filter(p => inArchive(p.publishDate, today))
      .map(({ number, title, difficulty, publishDate }) => ({ number, title, difficulty, publishDate }))
      .reverse()
  }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('challenges')
    .select('puzzle_number, title, difficulty, published_at')
    .eq('kind', 'puzzle')
    .eq('status', 'approved')
    .gte('published_at', addDays(today, -ARCHIVE_DAYS))
    .lte('published_at', addDays(today, -1))
    .order('published_at', { ascending: false })
  if (error) throw new Error(`past puzzles lookup failed: ${error.code ?? ''} ${error.message}`)
  return (data ?? []).map(r => ({ number: r.puzzle_number, title: r.title, difficulty: r.difficulty, publishDate: r.published_at }))
}

/** One puzzle from the last 7 days, without the answer. Null for today's, future and older ones. */
export async function getPastPuzzle(number: number, tz: string | null, now: Date = new Date()): Promise<PublicPuzzle | null> {
  const today = servableUntil(now, tz)
  let puzzle: PublicPuzzle | null = null
  if (isLocalPuzzleMode()) {
    const p = (await localPuzzles(now)).find(x => x.number === number)
    puzzle = p ? toPublic(p) : null
  } else {
    const supabase = await createClient()
    const { data, error } = await supabase
      .from('challenges')
      .select(PUBLIC_COLUMNS)
      .eq('kind', 'puzzle')
      .eq('status', 'approved')
      .eq('puzzle_number', number)
      .maybeSingle()
    if (error) throw new Error(`puzzle lookup failed: ${error.code ?? ''} ${error.message}`)
    puzzle = data ? toPublic(fromRow(data as unknown as Row)) : null
  }
  return puzzle && inArchive(puzzle.publishDate, today) ? puzzle : null
}

/** Every puzzle whose answer is public, newest first. For the sitemap and the list of older puzzles. */
export async function getPublicAnswers(now: Date = new Date()): Promise<PastPuzzle[]> {
  if (isLocalPuzzleMode()) {
    return (await localPuzzles(now))
      .filter(p => isAnswerPublic(p.publishDate, now))
      .map(({ number, title, difficulty, publishDate }) => ({ number, title, difficulty, publishDate }))
      .reverse()
  }
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('challenges')
    .select('puzzle_number, title, difficulty, published_at')
    .eq('kind', 'puzzle')
    .eq('status', 'approved')
    .lt('published_at', answersPublicBefore(now))
    .order('published_at', { ascending: false })
  if (error) throw new Error(`public answers lookup failed: ${error.code ?? ''} ${error.message}`)
  return (data ?? []).map(r => ({ number: r.puzzle_number, title: r.title, difficulty: r.difficulty, publishDate: r.published_at }))
}

/** A puzzle with its answer, for a public page. Null unless it is approved and its day has ended everywhere. */
export async function getPublicAnswer(number: number, now: Date = new Date()): Promise<StoredPuzzle | null> {
  const p = await getPuzzleWithKey(number, now)
  return p && p.status === 'approved' && isAnswerPublic(p.publishDate, now) ? p : null
}

/** Full puzzle including the key. Server only, for grading. */
export async function getPuzzleWithKey(number: number, now: Date = new Date()): Promise<StoredPuzzle | null> {
  if (isLocalPuzzleMode()) return (await localPuzzles(now)).find(p => p.number === number) ?? null
  const admin = createAdminClient()
  const { data, error } = await admin
    .from('challenges')
    .select(FULL_COLUMNS)
    .eq('kind', 'puzzle')
    .eq('puzzle_number', number)
    .maybeSingle()
  if (error) throw new Error(`puzzle lookup failed: ${error.code ?? ''} ${error.message}`)
  return data ? fromRow(data as unknown as Row) : null
}

/** The signed in learner's id, or null. */
export async function currentUserId(): Promise<string | null> {
  if (isLocalPuzzleMode()) return null
  try {
    const supabase = await createClient()
    const { data: { user } } = await supabase.auth.getUser()
    return user?.id ?? null
  } catch {
    return null
  }
}

/**
 * Records a signed in answer through record_attempt, the only write path for
 * attempts, XP and streaks. The time is left out on purpose: it is measured in
 * the browser, so it is untrusted and must not earn a speed bonus.
 */
export async function recordAnswer(userId: string, p: StoredPuzzle, selected: OptionId, tz: string): Promise<RecordOutcome> {
  const admin = createAdminClient()
  const { data, error } = await admin.rpc('record_attempt', {
    p_user: userId,
    p_challenge: p.id,
    p_selected: OPTION_IDS.indexOf(selected),
    p_time_ms: null,
    p_tz: tz,
  })
  if (error || !data || data.error) throw new Error(`record_attempt failed: ${error?.message ?? data?.error ?? 'no data'}`)
  if (!data.already_attempted) {
    return { selected, correct: Boolean(data.is_correct), streak: data.current_streak ?? null, alreadyAnswered: false }
  }
  // A repeat: report the first, scored answer and the current streak.
  const prior = await getPriorAnswer(userId, p)
  return { selected: prior?.selected ?? selected, correct: prior?.correct ?? Boolean(data.is_correct), streak: prior?.streak ?? null, alreadyAnswered: true }
}

/** Which recent puzzles a signed in learner has played: puzzle number to right or wrong. */
export async function getPlayed(userId: string, now: Date = new Date()): Promise<Record<number, boolean>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from('user_attempts')
    .select('is_correct, challenges(puzzle_number)')
    .eq('user_id', userId)
    // A puzzle in the list cannot have been answered before it was published.
    .gte('attempted_at', addDays(now.toISOString().slice(0, 10), -ARCHIVE_DAYS - 2))
  if (error) return {}
  const rows = (data ?? []) as unknown as { is_correct: boolean; challenges: { puzzle_number: number | null } | null }[]
  return Object.fromEntries(rows.flatMap(r => (r.challenges?.puzzle_number ? [[r.challenges.puzzle_number, Boolean(r.is_correct)]] : [])))
}

/** A signed in learner's scored answer to this puzzle, if any. */
export async function getPriorAnswer(userId: string, p: StoredPuzzle): Promise<{ selected: OptionId; correct: boolean; streak: number } | null> {
  if (!p.id) return null
  const admin = createAdminClient()
  const [{ data: attempt }, { data: streak }] = await Promise.all([
    admin.from('user_attempts').select('selected_option, is_correct').eq('user_id', userId).eq('challenge_id', p.id).maybeSingle(),
    admin.from('streaks').select('current_streak').eq('user_id', userId).maybeSingle(),
  ])
  if (!attempt) return null
  return {
    selected: OPTION_IDS[attempt.selected_option] ?? 'a',
    correct: Boolean(attempt.is_correct),
    streak: streak?.current_streak ?? 0,
  }
}
