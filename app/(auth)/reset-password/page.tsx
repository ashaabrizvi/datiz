import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { AuthShell } from '@/components/auth/AuthShell'
import { ResetPasswordForm } from '@/components/auth/ResetPasswordForm'
import { createClient } from '@/lib/supabase/server'

export const metadata: Metadata = { title: 'Choose a new password', robots: { index: false } }

/** Reached from the reset email. The callback has already signed the person in. */
export default async function ResetPasswordPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/forgot-password?error=link')

  return (
    <AuthShell>
      <h1 className="mb-2 font-display text-[28px] font-semibold text-text">Choose a new password</h1>
      <p className="mb-8 text-[15px] text-muted">For <span className="break-words">{user.email}</span></p>
      <ResetPasswordForm email={user.email ?? ''} />
    </AuthShell>
  )
}
