import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'
import { isValidEmail, looksLikeBot, normalizeEmail, RateLimiter } from '@/lib/spam'
import { sendWaitlistConfirmation } from '@/lib/email/confirmation'
import { EARLY_OFFER_SEATS } from '@/lib/site'

const schema = z.object({
  email: z.string().max(254),
  source: z.string().max(40).optional().default('landing'),
  consent: z.literal(true),
  company: z.string().max(200).optional(), // honeypot
  elapsed_ms: z.number().int().min(0).optional(),
})

const limiter = new RateLimiter(5, 60 * 60 * 1000) // 5 per IP per hour, per instance

function clientIp(req: NextRequest): string {
  return req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown'
}

export async function POST(req: NextRequest) {
  const body = await req.json().catch(() => null)
  const parsed = schema.safeParse(body)
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please enter a valid email and tick the consent box.' }, { status: 400 })
  }

  const { source, company, elapsed_ms } = parsed.data
  const email = normalizeEmail(parsed.data.email)
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: 'Please enter a valid email.' }, { status: 400 })
  }

  // Bots get a normal looking success so they do not adapt. Nothing is stored.
  if (looksLikeBot({ honeypot: company, elapsedMs: elapsed_ms })) {
    return NextResponse.json({ message: 'You are on the list.' }, { status: 201 })
  }

  if (!limiter.allow(clientIp(req))) {
    return NextResponse.json({ error: 'Too many attempts. Please try again later.' }, { status: 429 })
  }

  let supabase
  try {
    supabase = createAdminClient()
  } catch (err) {
    console.error('[waitlist]', err instanceof Error ? err.message : err)
    return NextResponse.json({ error: 'Signups are briefly unavailable. Please try again soon.' }, { status: 503 })
  }

  const { data, error } = await supabase
    .from('waitlist')
    .insert({ email, source, consented_at: new Date().toISOString() })
    .select('created_at')
    .single()

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ message: 'You are already on the list.', already: true }, { status: 200 })
    }
    console.error('[waitlist] insert failed', error.code, error.message)
    return NextResponse.json({ error: 'Something went wrong. Please try again.' }, { status: 500 })
  }

  // Position = how many people joined up to and including this signup.
  // Counted rather than taken from a sequence, because failed inserts leave gaps in sequences.
  const { count } = await supabase
    .from('waitlist')
    .select('id', { count: 'exact', head: true })
    .lte('created_at', data.created_at)
  const position = count ?? null
  const emailed = await sendWaitlistConfirmation(email, position)

  return NextResponse.json(
    {
      message: emailed ? 'You are on the list. Check your inbox for a confirmation.' : 'You are on the list.',
      early_offer: position !== null && position <= EARLY_OFFER_SEATS,
    },
    { status: 201 },
  )
}
