import { NextRequest, NextResponse } from 'next/server'
import { getTodayPuzzle } from '@/lib/puzzles/server'
import { isValidTimeZone } from '@/lib/puzzles/date'

// Today's puzzle without the answer. Used by the landing page preview.
export async function GET(req: NextRequest) {
  const raw = req.nextUrl.searchParams.get('tz')
  const tz = isValidTimeZone(raw) ? raw : 'UTC'
  try {
    const today = await getTodayPuzzle(tz)
    return NextResponse.json(today, { headers: { 'Cache-Control': 'public, max-age=60, s-maxage=300' } })
  } catch (err) {
    console.error('[puzzle/today]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Could not load the puzzle.' }, { status: 500 })
  }
}
