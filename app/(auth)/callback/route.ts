import { NextRequest, NextResponse } from 'next/server'
import { createClient } from '@/lib/supabase/server'

export async function GET(request: NextRequest) {
  const { searchParams, origin } = new URL(request.url)
  const code = searchParams.get('code')
  // A fixed word, not a path, so the link can never send anyone to another site.
  const isReset = searchParams.get('next') === 'reset'

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) return NextResponse.redirect(`${origin}${isReset ? '/reset-password' : '/dashboard'}`)
  }

  return NextResponse.redirect(`${origin}${isReset ? '/forgot-password?error=link' : '/login?error=callback'}`)
}
