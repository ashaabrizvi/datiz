import { NextRequest } from 'next/server'
import { createAdminClient } from '@/lib/supabase/admin'
import { cleanProps, isEventName } from '@/lib/analytics/events'
import { RateLimiter } from '@/lib/spam'

const limiter = new RateLimiter(120, 60 * 1000) // per session per minute, per instance

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  if (!body || !isEventName(body.name)) return new Response(null, { status: 400 })

  const sessionId = typeof body.session_id === 'string' ? body.session_id.slice(0, 64) : null
  if (!limiter.allow(sessionId ?? 'anon')) return new Response(null, { status: 429 })

  try {
    const supabase = createAdminClient()
    await supabase.from('events').insert({
      name: body.name,
      props: cleanProps(body.props),
      path: typeof body.path === 'string' ? body.path.slice(0, 200) : null,
      referrer: typeof body.referrer === 'string' ? body.referrer.slice(0, 200) : null,
      session_id: sessionId,
    })
  } catch (err) {
    console.error('[events]', err instanceof Error ? err.message : err)
  }
  // Always 204: analytics should never surface errors to visitors.
  return new Response(null, { status: 204 })
}
