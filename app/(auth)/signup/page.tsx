'use client'
import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { EMAIL_AUTH_LIVE } from '@/lib/features'
import { loadClient } from '@/lib/supabase/lazy'
import { Logo } from '@/components/brand/Logo'
import { Input } from '@/components/ui/Input'
import { Button, buttonClass } from '@/components/ui/Button'
import { AlertIcon } from '@/components/ui/Icons'
import { USERNAME_HINT, USERNAME_PATTERN } from '@/lib/username'

const LOAD_ERROR = 'Something went wrong. Check your connection and try again.'

export default function SignupPage() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [username, setUsername] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const [sentTo, setSentTo] = useState<string | null>(null)
  const [googleLoading, setGoogleLoading] = useState(false)

  // Fetch the sign in library once the page is usable, so the first press is quick.
  useEffect(() => { loadClient().catch(() => {}) }, [])

  async function submit(e: React.FormEvent) {
    e.preventDefault()
    setError('')
    if (!USERNAME_PATTERN.test(username.trim())) { setError(`Username: ${USERNAME_HINT}`); return }
    if (password.length < 8) { setError('Password must be at least 8 characters'); return }
    setLoading(true)
    try {
      const supabase = await loadClient()
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { username: username.trim() }, emailRedirectTo: `${window.location.origin}/callback` },
      })
      if (error) { setError(error.message); setLoading(false); return }
      // No session means the address has to be confirmed by email first.
      if (!data.session) { setSentTo(email); setLoading(false); return }
      router.push('/dashboard')
      router.refresh()
    } catch {
      setError(LOAD_ERROR)
      setLoading(false)
    }
  }

  async function signInWithGoogle() {
    setGoogleLoading(true)
    setError('')
    try {
      const supabase = await loadClient()
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: { redirectTo: `${window.location.origin}/callback` },
      })
      if (error) throw error
    } catch {
      setError(LOAD_ERROR)
      setGoogleLoading(false)
    }
  }

  if (sentTo) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
        <main className="w-full max-w-[400px]">
          <Link href="/" aria-label="Datiz home" className="mb-8 inline-flex min-h-12 items-center">
            <Logo />
          </Link>
          <div role="status">
            <h1 className="mb-2 font-display text-[28px] font-semibold text-text">Check your email</h1>
            <p className="mb-6 text-[15px] leading-relaxed text-muted">
              To finish, open the link we sent to <span className="font-semibold break-words text-text">{sentTo}</span>. Use this browser if you can. If nothing arrives, look in spam, or you may already have an account.
            </p>
          </div>
          <Link href="/login" className={buttonClass({ variant: 'outline', size: 'lg', className: 'w-full' })}>Go to sign in</Link>
        </main>
      </div>
    )
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-bg px-4 py-10">
      <main className="w-full max-w-[400px]">
        <Link href="/" aria-label="Datiz home" className="mb-8 inline-flex min-h-12 items-center">
          <Logo />
        </Link>
        <h1 className="mb-2 font-display text-[28px] font-semibold text-text">Start your streak</h1>
        <p className="mb-8 text-[15px] text-muted">
          {EMAIL_AUTH_LIVE ? 'Create an account. The daily puzzle is free, forever.' : 'Create an account with Google. The daily puzzle is free, forever. You can change your public name in Settings.'}
        </p>

        {/* Google OAuth */}
        <button
          type="button"
          onClick={signInWithGoogle}
          disabled={googleLoading}
          className={buttonClass({ variant: 'outline', size: 'lg', className: 'mb-5 w-full' })}
        >
          <GoogleIcon />
          {googleLoading ? 'Redirecting…' : 'Continue with Google'}
        </button>

        {error && (
          <p role="alert" className="mb-4 flex items-start gap-2 text-[14px] text-error">
            <AlertIcon className="mt-0.5 shrink-0" />
            <span>{error}</span>
          </p>
        )}

        {EMAIL_AUTH_LIVE && (
          <>
            {/* Divider */}
            <div className="mb-5 flex items-center gap-3" aria-hidden="true">
              <span className="h-px flex-1 bg-border" />
              <span className="text-[13px] text-muted">or</span>
              <span className="h-px flex-1 bg-border" />
            </div>

            <form onSubmit={submit} className="flex flex-col gap-4">
              <div>
                <label htmlFor="username" className="mb-1.5 block text-[14px] font-semibold text-text">Username</label>
                <Input id="username" name="username" autoComplete="username" value={username} onChange={e => setUsername(e.target.value)} placeholder="datasniper" required minLength={3} maxLength={20} aria-describedby="username-hint" />
                <p id="username-hint" className="mt-1.5 text-[13px] text-muted">Other players see this on the leaderboard.</p>
              </div>
              <div>
                <label htmlFor="email" className="mb-1.5 block text-[14px] font-semibold text-text">Email</label>
                <Input id="email" name="email" type="email" autoComplete="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              <div>
                <label htmlFor="password" className="mb-1.5 block text-[14px] font-semibold text-text">Password</label>
                <Input id="password" name="password" type="password" autoComplete="new-password" value={password} onChange={e => setPassword(e.target.value)} placeholder="min 8 characters" required minLength={8} />
              </div>
              <Button type="submit" size="lg" disabled={loading} className="w-full mt-2">
                {loading ? 'Creating account…' : 'Create account'}
              </Button>
            </form>
          </>
        )}

        <p className="mt-6 text-center text-[15px] text-muted">
          Already have one?{' '}
          <Link href="/login" className="font-semibold text-accent underline underline-offset-2">Sign in</Link>
        </p>
      </main>
    </div>
  )
}

function GoogleIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true">
      <path d="M17.64 9.2c0-.637-.057-1.251-.164-1.84H9v3.481h4.844c-.209 1.125-.843 2.078-1.796 2.717v2.258h2.908c1.702-1.567 2.684-3.875 2.684-6.615z" fill="#4285F4"/>
      <path d="M9 18c2.43 0 4.467-.806 5.956-2.184l-2.908-2.258c-.806.54-1.837.86-3.048.86-2.344 0-4.328-1.584-5.036-3.711H.957v2.332A8.997 8.997 0 0 0 9 18z" fill="#34A853"/>
      <path d="M3.964 10.707A5.41 5.41 0 0 1 3.682 9c0-.593.102-1.17.282-1.707V4.961H.957A8.996 8.996 0 0 0 0 9c0 1.452.348 2.827.957 4.039l3.007-2.332z" fill="#FBBC05"/>
      <path d="M9 3.58c1.321 0 2.508.454 3.44 1.345l2.582-2.58C13.463.891 11.426 0 9 0A8.997 8.997 0 0 0 .957 4.961L3.964 6.293C4.672 4.166 6.656 3.58 9 3.58z" fill="#EA4335"/>
    </svg>
  )
}
