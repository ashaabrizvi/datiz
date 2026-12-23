'use client'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
import { loadClient } from '@/lib/supabase/lazy'

/** Signs out and returns to the home page. Shared by the account menu and Settings. */
export function useSignOut() {
  const [signingOut, setSigningOut] = useState(false)
  const router = useRouter()

  async function signOut() {
    setSigningOut(true)
    try {
      await (await loadClient()).auth.signOut()
    } finally {
      setSigningOut(false)
      router.replace('/')
      router.refresh()
    }
  }

  return { signOut, signingOut }
}
