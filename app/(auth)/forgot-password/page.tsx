import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { EMAIL_AUTH_LIVE } from '@/lib/features'
import { AuthShell } from '@/components/auth/AuthShell'
import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

export const metadata: Metadata = { title: 'Reset your password', robots: { index: false } }

export default async function ForgotPasswordPage({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  if (!EMAIL_AUTH_LIVE) redirect('/login')
  const { error } = await searchParams
  return (
    <AuthShell>
      <ForgotPasswordForm linkFailed={error === 'link'} />
    </AuthShell>
  )
}
