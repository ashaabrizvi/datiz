'use client'
import { useState } from 'react'
import Link from 'next/link'
import { Button, buttonClass } from '@/components/ui/Button'
import { AlertIcon } from '@/components/ui/Icons'
import { Input } from '@/components/ui/Input'
import { loadClient } from '@/lib/supabase/lazy'

export function ForgotPasswordForm({ linkFailed }: { linkFailed: boolean }) {
  const [email, setEmail] = useState('')
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(
    linkFailed ? 'That reset link did not work. It may have expired, or it was opened in a different browser. Ask for a new one below.' : ''
  )

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const supabase = await loadClient()
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/callback?next=reset`,
      })
      if (error) throw error
      setSentTo(email)
    } catch {
      setError('We could not send the email. Wait a few minutes and try again.')
    } finally {
      setLoading(false)
    }
  }

  if (sentTo) {
    return (
      <>
        <div role="status">
          <h1 className="mb-2 font-display text-[28px] font-semibold text-text">Check your email</h1>
          <p className="mb-6 text-[15px] leading-relaxed text-muted">
            If <span className="font-semibold break-words text-text">{sentTo}</span> has a Datiz account, a reset link is on its way. Open it in this browser. If nothing arrives, look in spam.
          </p>
        </div>
        <Link href="/login" className={buttonClass({ variant: 'outline', size: 'lg', className: 'w-full' })}>Back to sign in</Link>
      </>
    )
  }

  return (
    <>
      <h1 className="mb-2 font-display text-[28px] font-semibold text-text">Reset your password</h1>
      <p className="mb-8 text-[15px] text-muted">Enter your email and we will send you a link to choose a new one.</p>
      <form onSubmit={submit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="email" className="mb-1.5 block text-[14px] font-semibold text-text">Email</label>
          <Input id="email" name="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
        </div>
        {error && (
          <p role="alert" className="flex items-start gap-2 text-[14px] text-error">
            <AlertIcon className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}
        <Button type="submit" size="lg" disabled={loading} className="w-full mt-2">
          {loading ? 'Sending' : 'Send reset link'}
        </Button>
      </form>
      <p className="mt-6 text-center text-[15px] text-muted">
        <Link href="/login" className="font-semibold text-accent underline underline-offset-2">Back to sign in</Link>
      </p>
    </>
  )
}
