// The Worker Cloudflare runs: the site as OpenNext builds it, plus the hourly job for the daily email.
import site from '../.open-next/worker.js'
import { DAILY_REMINDER_LIVE } from '../lib/features'
import { reminderCronKey } from '../lib/reminder/cronKey'

const worker = {
  fetch: site.fetch,

  async scheduled(_event, env, ctx) {
    if (!DAILY_REMINDER_LIVE) return
    if (!env.SUPABASE_SECRET_KEY) throw new Error('daily email: SUPABASE_SECRET_KEY is not set')
    const req = new Request('https://datiz.internal/api/reminder/send', {
      method: 'POST',
      headers: { authorization: `Bearer ${await reminderCronKey(env.SUPABASE_SECRET_KEY)}` },
    })
    const res = await site.fetch(req, env, ctx)
    const body = await res.text()
    // Failing here marks the run as failed in the Cloudflare dashboard.
    if (!res.ok) throw new Error(`daily email: ${res.status} ${body.slice(0, 200)}`)
    console.log('daily email', body)
  },
}

export default worker
