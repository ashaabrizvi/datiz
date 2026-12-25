import { NextRequest } from 'next/server'
import { createClient } from '@/lib/supabase/server'
import { streamExplanation } from '@/lib/ai/explain'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'
import { RateLimiter } from '@/lib/spam'
import { AI_EXPLAIN_LIVE } from '@/lib/features'
import { PRACTICE_TRACKS } from '@/lib/practice'

// Best effort, per server instance. Phase 1 adds a stored daily allowance and a cache.
const limiter = new RateLimiter(20, 24 * 60 * 60 * 1000)

const schema = z.object({
  challenge_id: z.string().uuid(),
  selected_option: z.number().int().min(0).max(9),
})

export async function POST(req: NextRequest) {
  if (!AI_EXPLAIN_LIVE) return new Response('Not open yet', { status: 404 })
  const body = await req.json().catch(() => ({}))
  const parsed = schema.safeParse(body)
  if (!parsed.success) return new Response('Invalid input', { status: 400 })

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return new Response('Unauthorized', { status: 401 })

  if (!limiter.allow(user.id)) return new Response('Daily AI explanation limit reached. Try again tomorrow.', { status: 429 })

  // The answer key is not readable by users, so read it with the server client.
  // An explanation gives the answer away, so only for a Practice question the learner has answered.
  const admin = createAdminClient()
  const [{ data: challenge }, { data: attempt }] = await Promise.all([
    admin.from('challenges')
      .select('kind, track, question, code_snippet, options')
      .eq('id', parsed.data.challenge_id)
      .maybeSingle(),
    admin.from('user_attempts')
      .select('id')
      .eq('user_id', user.id)
      .eq('challenge_id', parsed.data.challenge_id)
      .maybeSingle(),
  ])

  if (!challenge || !attempt || challenge.kind !== 'practice' || !PRACTICE_TRACKS.includes(challenge.track)) return new Response('Not found', { status: 404 })

  const stream = await streamExplanation({
    question: challenge.question,
    codeSnippet: challenge.code_snippet,
    options: challenge.options,
    selectedIndex: parsed.data.selected_option,
  })

  return new Response(
    new ReadableStream({
      async start(controller) {
        for await (const chunk of stream) {
          if (chunk.type === 'content_block_delta' && chunk.delta.type === 'text_delta') {
            controller.enqueue(new TextEncoder().encode(chunk.delta.text))
          }
        }
        controller.close()
      },
    }),
    { headers: { 'Content-Type': 'text/plain; charset=utf-8' } }
  )
}
