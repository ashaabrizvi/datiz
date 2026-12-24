import { NextRequest, NextResponse } from 'next/server'
import { Resend } from 'resend'
import { DAILY_REMINDER_LIVE } from '@/lib/features'
import { reminderCronKey, sameKey } from '@/lib/reminder/cronKey'
import { sendDueReminders, type Claimed, type SendResult } from '@/lib/reminder/send'
import { SITE_URL } from '@/lib/site'
import { createAdminClient } from '@/lib/supabase/admin'

interface Row {
  user_id: string
  email: string
  token: string
  puzzle_number: number
  title: string
  streak: number
}

/** Called every hour by cloudflare/worker.mjs. Nobody else has the key. */
export async function POST(req: NextRequest) {
  const secret = process.env.SUPABASE_SECRET_KEY
  const given = req.headers.get('authorization') ?? ''
  if (!secret || !sameKey(given, `Bearer ${await reminderCronKey(secret)}`)) return NextResponse.json({ error: 'Not found' }, { status: 404 })
  if (!DAILY_REMINDER_LIVE) return NextResponse.json({ off: true })
  // Checked before anything is marked as sent.
  const key = process.env.RESEND_API_KEY
  if (!key) return NextResponse.json({ error: 'RESEND_API_KEY is not set' }, { status: 503 })

  const admin = createAdminClient()
  const resend = new Resend(key)
  const from = process.env.EMAIL_FROM ?? 'Datiz <hello@datizdaily.com>'
  try {
    const result = await sendDueReminders({
      siteUrl: SITE_URL,
      claim: async (): Promise<Claimed[]> => {
        const { data, error } = await admin.rpc('claim_daily_reminders', { p_limit: 100 })
        if (error) throw new Error(`claim failed: ${error.message}`)
        return ((data ?? []) as Row[]).map(r => ({ userId: r.user_id, email: r.email, token: r.token, number: r.puzzle_number, title: r.title, streak: r.streak }))
      },
      sendBatch: async (emails): Promise<SendResult> => {
        try {
          // Permissive: one address the service refuses does not stop the other 99.
          const { data, error } = await resend.batch.send(emails.map(e => ({ from, ...e })), { batchValidation: 'permissive' })
          if (!error) {
            if (data.errors?.length) console.error('[reminder] addresses refused', data.errors.length)
            return 'sent'
          }
          console.error('[reminder] mail service', error.name, error.statusCode)
          return error.statusCode !== null && error.statusCode >= 400 && error.statusCode < 500 ? 'rejected' : 'unknown'
        } catch (e) {
          console.error('[reminder] send', e instanceof Error ? e.message : 'unknown')
          return 'unknown'
        }
      },
      release: async ids => {
        const { error } = await admin.from('daily_reminders').update({ last_sent_on: null }).in('user_id', ids)
        if (error) console.error('[reminder] release', error.message)
      },
    })
    return NextResponse.json(result, { status: result.released || result.unknown ? 502 : 200 })
  } catch (e) {
    console.error('[reminder]', e instanceof Error ? e.message : e)
    return NextResponse.json({ error: 'Sending failed' }, { status: 500 })
  }
}
