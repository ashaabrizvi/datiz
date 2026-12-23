'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { AlertIcon } from '@/components/ui/Icons'
import { Input } from '@/components/ui/Input'
import { loadClient } from '@/lib/supabase/lazy'

export function ResetPasswordForm({ email }: { email: string }) {
  const router = useRouter()
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      const supabase = await loadClient()
      const { error } = await supabase.auth.updateUser({ password })
      if (error) { setError(error.message); setLoading(false); return }
      // Whoever knew the old password should not stay signed in elsewhere.
      await supabase.auth.signOut({ scope: 'others' }).catch(() => {})
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError('Your password was not changed. Check your connection and try again.')
      setLoading(false)
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-4">
      {/* Lets password managers save the new password against the right account. */}
      <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
      <div>
        <label htmlFor="password" className="mb-1.5 block text-[14px] font-semibold text-text">New password</label>
        <Input id="password" name="password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="min 8 characters" required minLength={8} />
      </div>
      {error && (
        <p role="alert" className="flex items-start gap-2 text-[14px] text-error">
          <AlertIcon className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </p>
      )}
      <Button type="submit" size="lg" disabled={loading} className="w-full mt-2">
        {loading ? 'Saving' : 'Save new password'}
      </Button>
    </form>
  )
}
