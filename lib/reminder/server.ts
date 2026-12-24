import 'server-only'
import { DAILY_REMINDER_LIVE } from '@/lib/features'
import { createAdminClient } from '@/lib/supabase/admin'
import { zoneLabel } from './zone'

/** What the opt in shows. */
export interface ReminderState {
  on: boolean
  /** In words. Null when off. */
  zone: string | null
}

/** Null when the daily email is switched off or its state could not be read: show nothing. */
export async function getReminder(userId: string): Promise<ReminderState | null> {
  if (!DAILY_REMINDER_LIVE) return null
  try {
    const { data, error } = await createAdminClient().from('daily_reminders').select('timezone').eq('user_id', userId).maybeSingle()
    if (error) throw new Error(error.message)
    return { on: Boolean(data), zone: data ? zoneLabel(data.timezone) : null }
  } catch (e) {
    console.error('[reminder] state', e instanceof Error ? e.message : e)
    return null
  }
}
