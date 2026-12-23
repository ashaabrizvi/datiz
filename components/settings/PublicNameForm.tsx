'use client'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/Button'
import { AlertIcon, CheckIcon } from '@/components/ui/Icons'
import { Input } from '@/components/ui/Input'
import { loadClient } from '@/lib/supabase/lazy'
import { USERNAME_HINT, USERNAME_PATTERN } from '@/lib/username'

type Status = { kind: 'idle' | 'saving' | 'saved' } | { kind: 'error'; message: string }

/** Lets people choose the name other players see on the leaderboard. */
export function PublicNameForm({ userId, username }: { userId: string; username: string }) {
  const router = useRouter()
  const [value, setValue] = useState(username)
  const [status, setStatus] = useState<Status>({ kind: 'idle' })

  async function save(e: React.FormEvent) {
    e.preventDefault()
    const next = value.trim()
    if (!USERNAME_PATTERN.test(next)) {
      setStatus({ kind: 'error', message: USERNAME_HINT })
      return
    }
    setStatus({ kind: 'saving' })
    try {
      const supabase = await loadClient()
      const { data, error } = await supabase.from('profiles').update({ username: next }).eq('id', userId).select('username')
      if (error?.code === '23505') {
        setStatus({ kind: 'error', message: 'That name is taken. Try another one.' })
        return
      }
      if (error || !data?.length) throw error ?? new Error('not saved')
      setValue(next)
      setStatus({ kind: 'saved' })
      router.refresh()
    } catch {
      setStatus({ kind: 'error', message: 'Your name was not saved. Check your connection and try again.' })
    }
  }

  return (
    <form onSubmit={save}>
      <label htmlFor="public-name" className="mb-1.5 block text-[14px] font-semibold text-text">Name</label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <Input
          id="public-name"
          name="public-name"
          autoComplete="off"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={20}
          required
          value={value}
          aria-describedby="public-name-status"
          aria-invalid={status.kind === 'error' || undefined}
          onChange={e => { setValue(e.target.value); setStatus({ kind: 'idle' }) }}
        />
        <Button type="submit" disabled={status.kind === 'saving' || value.trim() === username}>
          {status.kind === 'saving' ? 'Saving' : 'Save'}
        </Button>
      </div>
      <p id="public-name-status" role="status" className={`mt-2 flex items-start gap-2 text-[14px] ${status.kind === 'error' ? 'text-error' : 'text-muted'}`}>
        {status.kind === 'error' && <><AlertIcon className="mt-0.5 shrink-0" /><span>{status.message}</span></>}
        {status.kind === 'saved' && <><CheckIcon className="mt-0.5 shrink-0" /><span>Saved</span></>}
        {(status.kind === 'idle' || status.kind === 'saving') && <span>{USERNAME_HINT}</span>}
      </p>
    </form>
  )
}
