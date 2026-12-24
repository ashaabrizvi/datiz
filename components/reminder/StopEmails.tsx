'use client'
import Link from 'next/link'
import { useCallback, useEffect, useRef, useState } from 'react'
import { Button } from '@/components/ui/Button'
import { StatusLine } from '@/components/ui/Icons'

/** Stops the emails as soon as the page opens, so the link in the email is one tap. */
export function StopEmails({ token }: { token: string }) {
  const [state, setState] = useState<'working' | 'done' | 'used' | 'failed'>('working')
  const started = useRef(false)
  const url = `/api/reminder/unsubscribe?t=${token}`

  const stop = useCallback(async () => {
    try {
      const res = await fetch(url, { method: 'POST' })
      if (!res.ok) throw new Error('not saved')
      setState((await res.json()).used ? 'used' : 'done')
    } catch {
      setState('failed')
    }
  }, [url])

  useEffect(() => {
    if (started.current) return
    started.current = true
    void stop()
  }, [stop])

  return (
    <>
      <noscript>
        {/* Without JavaScript nothing happens by itself, so the line below would be wrong. */}
        <style>{'#stop-status{display:none}'}</style>
        <p className="mb-4 text-[16px] text-text">Press the button to stop the daily email.</p>
        <form method="post" action={`${url}&form=1`}>
          <button type="submit" className="min-h-12 rounded-control bg-accent px-5 font-semibold text-on-accent">Stop the daily email</button>
        </form>
      </noscript>
      <div id="stop-status" role="status">
        {state === 'working' && <p className="text-[16px] text-muted">Stopping the daily email</p>}
        {state === 'done' && <Stopped />}
        {state === 'used' && <LinkUsed />}
        {state === 'failed' && <p className="text-[17px]"><StatusLine ok={false}>We could not stop the email</StatusLine></p>}
      </div>
      {state === 'failed' && (
        <>
          <p className="mt-2 text-[16px] leading-relaxed text-muted">
            Check your connection and try again, or turn the email off in <SettingsLink />.
          </p>
          <Button className="mt-4" onClick={() => { setState('working'); void stop() }}>Try again</Button>
        </>
      )}
    </>
  )
}

function SettingsLink() {
  return <Link href="/settings" className="font-semibold text-accent underline underline-offset-4">Settings</Link>
}

/** The link matched nothing: the email was already turned off, and maybe on again since. */
export function LinkUsed() {
  return (
    <>
      <p className="text-[17px] font-semibold text-text">This link is out of date</p>
      <p className="mt-2 text-[16px] leading-relaxed text-muted">
        The email was already turned off. If you have turned it on again since, use the link in the newest email, or turn it off
        in <SettingsLink />.
      </p>
    </>
  )
}

export function Stopped() {
  return (
    <>
      <p className="text-[17px]"><StatusLine ok>The daily email is off</StatusLine></p>
      <p className="mt-2 text-[16px] leading-relaxed text-muted">Your account and your streak have not changed. You can turn the email on again in <SettingsLink />.</p>
    </>
  )
}
