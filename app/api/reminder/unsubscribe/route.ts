import { NextRequest, NextResponse } from 'next/server'
import { z } from 'zod'
import { createAdminClient } from '@/lib/supabase/admin'

const seeOther = (path: string) => new NextResponse(null, { status: 303, headers: { Location: path } })

/** Some mail apps open the address in a browser instead of posting to it. Changes nothing itself. */
export function GET(req: NextRequest) {
  const token = z.uuid().safeParse(req.nextUrl.searchParams.get('t'))
  return seeOther(token.success ? `/unsubscribe?t=${token.data}` : '/unsubscribe')
}

/**
 * One tap unsubscribe, from the button in a mail app or from /unsubscribe. No sign in, and it
 * works even when the feature is switched off. Only POST changes anything, because mail
 * scanners open the links in an email. `used`: the link matched nothing, so it says nothing
 * about whether the player gets the email now.
 */
export async function POST(req: NextRequest) {
  const token = z.uuid().safeParse(req.nextUrl.searchParams.get('t'))
  // The page's form, for browsers without JavaScript.
  const form = req.nextUrl.searchParams.get('form') === '1'
  if (!token.success) return NextResponse.json({ error: 'This link is not complete.' }, { status: 400 })
  let used = false
  try {
    const { data, error } = await createAdminClient().from('daily_reminders').delete().eq('token', token.data).select('user_id')
    if (error) throw new Error(error.message)
    used = data.length === 0
  } catch (e) {
    console.error('[reminder] unsubscribe', e instanceof Error ? e.message : e)
    if (form) return seeOther(`/unsubscribe?t=${token.data}&done=failed`)
    return NextResponse.json({ error: 'Not saved. Please try again.' }, { status: 500 })
  }
  if (form) return seeOther(`/unsubscribe?done=${used ? 'used' : '1'}`)
  return NextResponse.json({ used })
}
