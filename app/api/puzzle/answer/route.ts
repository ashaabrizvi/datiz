import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { answerPuzzle } from '@/lib/puzzles/grade'
import { currentUserId, getPuzzleWithKey, recordAnswer } from '@/lib/puzzles/server'
import { isValidTimeZone } from '@/lib/puzzles/date'
import { OPTION_IDS } from '@/lib/puzzles/types'
import { RateLimiter } from '@/lib/spam'

const schema = z.object({
  number: z.number().int().min(1).max(100000),
  selected: z.enum(OPTION_IDS as [string, ...string[]]),
  tz: z.string().max(64).optional(),
})

const limiter = new RateLimiter(60, 60 * 1000) // per IP per minute, per instance

// Grades on the server with the stored key. The answer and the explanation
// leave the server only in this response, after the learner has picked.
export async function POST(req: NextRequest) {
  const ip = req.headers.get('cf-connecting-ip') ?? req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ?? 'anon'
  if (!limiter.allow(ip)) return NextResponse.json({ error: 'Too many answers. Try again in a minute.' }, { status: 429 })

  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const { number, selected } = parsed.data
  const tz = isValidTimeZone(parsed.data.tz) ? parsed.data.tz : 'UTC'

  try {
    const userId = await currentUserId()
    const result = await answerPuzzle(
      {
        getPuzzle: getPuzzleWithKey,
        record: (p, sel, zone) => (userId ? recordAnswer(userId, p, sel, zone) : Promise.resolve(null)),
      },
      { number, selected: selected as (typeof OPTION_IDS)[number], tz },
    )
    if ('error' in result) {
      return NextResponse.json({ error: 'This puzzle is not available.' }, { status: 404 })
    }
    return NextResponse.json(result, { headers: { 'Cache-Control': 'no-store' } })
  } catch (err) {
    console.error('[puzzle/answer]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Could not check your answer.' }, { status: 500 })
  }
}
