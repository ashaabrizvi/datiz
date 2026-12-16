'use client'
import { useRef, useState } from 'react'
import Link from 'next/link'
import { track } from '@/lib/analytics/client'

type Status = 'idle' | 'loading' | 'done' | 'error'

export function EarlyAccessForm({ source = 'landing' }: { source?: string }) {
  const [email, setEmail] = useState('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<Status>('idle')
  const [message, setMessage] = useState('')
  const startedAt = useRef<number | null>(null)

  function markStart() {
    if (startedAt.current === null) startedAt.current = performance.now()
  }

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!consent) {
      setStatus('error')
      setMessage('Please tick the box so we can email you.')
      return
    }
    setStatus('loading')
    const form = new FormData(e.currentTarget)
    const elapsed = startedAt.current === null ? undefined : Math.round(performance.now() - startedAt.current)
    try {
      const res = await fetch('/api/waitlist', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          consent: true,
          source,
          company: String(form.get('company') ?? ''),
          elapsed_ms: elapsed,
        }),
      })
      const data = await res.json().catch(() => ({}))
      if (!res.ok) {
        setStatus('error')
        setMessage(data.error ?? 'Something went wrong. Please try again.')
        return
      }
      if (!data.already) track('waitlist_joined', { source, early_offer: Boolean(data.early_offer) })
      setStatus('done')
      setMessage(data.message ?? 'You are on the list.')
      setEmail('')
    } catch {
      setStatus('error')
      setMessage('Network error. Please try again.')
    }
  }

  if (status === 'done') {
    return (
      <p role="status" className="font-(family-name:--font-mono) text-[14px] text-(--color-gold)">
        ✓ {message}
      </p>
    )
  }

  const id = `email-${source}`
  return (
    <form onSubmit={submit} onFocus={markStart} className="w-full max-w-[460px] space-y-3 text-left" noValidate>
      <div className="flex flex-col gap-2 sm:flex-row">
        <label htmlFor={id} className="sr-only">Email address</label>
        <input
          id={id}
          type="email"
          autoComplete="email"
          inputMode="email"
          required
          placeholder="you@example.com"
          value={email}
          onChange={e => setEmail(e.target.value)}
          disabled={status === 'loading'}
          className="w-full flex-1 rounded-(--radius-card) border border-(--color-border) bg-(--color-bg-card) px-4 py-3 text-[14px] outline-none placeholder:text-(--color-text-muted) focus:border-(--color-gold)"
        />
        <button
          type="submit"
          disabled={status === 'loading'}
          className="rounded-(--radius-card) bg-(--color-gold) px-6 py-3 text-[14px] font-medium whitespace-nowrap text-(--color-bg) transition-opacity hover:opacity-85 disabled:opacity-50"
        >
          {status === 'loading' ? 'Joining...' : 'Join early access'}
        </button>
      </div>

      {/* Honeypot: hidden from people and screen readers, bots tend to fill it. */}
      <div aria-hidden="true" className="absolute -left-[9999px] h-px w-px overflow-hidden">
        <label>
          Company
          <input type="text" name="company" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <label className="flex items-start gap-2 text-[12px] leading-relaxed text-(--color-text-muted)">
        <input
          type="checkbox"
          checked={consent}
          onChange={e => setConsent(e.target.checked)}
          className="mt-0.5 accent-(--color-gold)"
        />
        <span>
          Email me about Datiz early access and launch. Unsubscribe any time. See the{' '}
          <Link href="/privacy" className="text-(--color-text) underline underline-offset-2">privacy policy</Link>.
        </span>
      </label>

      {status === 'error' && (
        <p role="alert" className="text-[13px] text-(--color-wrong)">
          ✗ {message}
        </p>
      )}
    </form>
  )
}
