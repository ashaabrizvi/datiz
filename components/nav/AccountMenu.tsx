'use client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { useEffect, useId, useRef, useState } from 'react'
import { loadClient } from '@/lib/supabase/lazy'

const ITEMS = [
  { href: '/dashboard', label: 'Progress' },
  { href: '/challenge', label: 'Practice' },
  { href: '/profile', label: 'Profile' },
  { href: '/settings', label: 'Settings' },
]

/** Account button for the site header. Opens a short list of app links and Sign out. */
export function AccountMenu() {
  const [open, setOpen] = useState(false)
  const [signingOut, setSigningOut] = useState(false)
  const wrap = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const listId = useId()
  const router = useRouter()

  useEffect(() => {
    if (!open) return
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false)
        button.current?.focus()
      }
    }
    function onClick(e: MouseEvent) {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('mousedown', onClick)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('mousedown', onClick)
    }
  }, [open])

  async function signOut() {
    setSigningOut(true)
    try {
      await (await loadClient()).auth.signOut()
    } finally {
      setOpen(false)
      setSigningOut(false)
      router.replace('/')
      router.refresh()
    }
  }

  return (
    <div ref={wrap} className="relative">
      <button
        ref={button}
        type="button"
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen(o => !o)}
        className="inline-flex min-h-12 items-center gap-1.5 rounded-control border border-control bg-card px-3 text-[15px] font-semibold text-text hover:border-text"
      >
        Account
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={open ? 'rotate-180' : ''}>
          <path d="M6 9l6 6 6-6" />
        </svg>
      </button>
      {open && (
        <ul id={listId} className="absolute right-0 z-50 mt-2 w-48 rounded-card border border-border bg-card p-1.5 shadow-lg">
          {ITEMS.map(item => (
            <li key={item.href}>
              <Link href={item.href} onClick={() => setOpen(false)} className="flex min-h-12 items-center rounded-control px-3 text-[15px] text-text hover:bg-bg">
                {item.label}
              </Link>
            </li>
          ))}
          <li className="mt-1 border-t border-border pt-1">
            <button type="button" onClick={signOut} disabled={signingOut} className="flex min-h-12 w-full items-center rounded-control px-3 text-left text-[15px] text-text hover:bg-bg disabled:opacity-50">
              {signingOut ? 'Signing out' : 'Sign out'}
            </button>
          </li>
        </ul>
      )}
    </div>
  )
}
