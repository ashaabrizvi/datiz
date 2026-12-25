import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { PRACTICE_LIVE } from '@/lib/features'
import { PRACTICE_TRACKS } from '@/lib/practice'
import { createClient } from '@/lib/supabase/server'
import { createAdminClient } from '@/lib/supabase/admin'

const schema = z.object({
  challenge_id: z.string().uuid(),
  selected_option: z.number().int().min(0).max(9),
  time_taken_ms: z.number().int().min(0).max(24 * 60 * 60 * 1000),
  tz: z.string().max(64).optional(),
})

// Grading and XP happen in the record_attempt database function, using the
// stored answer key. The browser never sees which option is correct before submitting.
export async function POST(req: NextRequest) {
  if (!PRACTICE_LIVE) return NextResponse.json({ error: 'Practice is not open yet' }, { status: 404 })
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })

  const { challenge_id, selected_option, time_taken_ms, tz } = parsed.data
  const admin = createAdminClient()
  // Only open Practice questions. Daily puzzles have their own route, which checks their date.
  const { data: question, error: readError } = await admin
    .from('challenges').select('kind, track').eq('id', challenge_id).maybeSingle()
  if (readError) {
    console.error('[submit]', readError.code, readError.message)
    return NextResponse.json({ error: 'Could not save your answer' }, { status: 500 })
  }
  if (question?.kind !== 'practice' || !PRACTICE_TRACKS.includes(question.track)) {
    return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })
  }

  const { data, error } = await admin.rpc('record_attempt', {
    p_user: user.id,
    p_challenge: challenge_id,
    p_selected: selected_option,
    p_time_ms: time_taken_ms,
    p_tz: tz ?? 'UTC',
  })

  if (error) {
    console.error('[submit]', error.code, error.message)
    return NextResponse.json({ error: 'Could not save your answer' }, { status: 500 })
  }
  if (data?.error === 'not_found') return NextResponse.json({ error: 'Challenge not found' }, { status: 404 })

  return NextResponse.json(data)
}
