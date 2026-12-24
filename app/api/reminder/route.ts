import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { DAILY_REMINDER_LIVE } from '@/lib/features'
import { currentUserId } from '@/lib/puzzles/server'
import { zoneLabel } from '@/lib/reminder/zone'
import { createAdminClient } from '@/lib/supabase/admin'

const schema = z.object({ on: z.boolean(), tz: z.string().max(64).optional() })

/** Turns the daily email on or off for the signed in player. Turning it off always works, even with the feature switched off. */
export async function POST(req: NextRequest) {
  const parsed = schema.safeParse(await req.json().catch(() => null))
  if (!parsed.success) return NextResponse.json({ error: 'Invalid input' }, { status: 400 })
  const { on, tz } = parsed.data
  if (on && !DAILY_REMINDER_LIVE) return NextResponse.json({ error: 'The daily email is not available yet.' }, { status: 404 })

  const userId = await currentUserId()
  if (!userId) return NextResponse.json({ error: 'Sign in first.' }, { status: 401 })
  try {
    const admin = createAdminClient()
    if (!on) {
      const { error } = await admin.from('daily_reminders').delete().eq('user_id', userId)
      if (error) throw new Error(error.message)
      return NextResponse.json({ on: false, zone: null })
    }
    const { data, error } = await admin.rpc('turn_on_daily_reminder', { p_user: userId, p_tz: tz ?? 'UTC' })
    if (error) throw new Error(error.message)
    return NextResponse.json({ on: true, zone: zoneLabel(data) })
  } catch (e) {
    console.error('[reminder]', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Not saved. Please try again.' }, { status: 500 })
  }
}
