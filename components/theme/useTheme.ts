'use client'
import { useCallback, useEffect, useSyncExternalStore } from 'react'
import { applyThemePref, readThemePref, resolvedTheme, syncThemeColor, THEME_EVENT, type ThemePref } from '@/lib/theme'
import { hasSessionCookie, loadClient } from '@/lib/supabase/lazy'

function subscribe(onChange: () => void) {
  const mq = window.matchMedia('(prefers-color-scheme: dark)')
  window.addEventListener(THEME_EVENT, onChange)
  window.addEventListener('storage', onChange)
  mq.addEventListener('change', onChange)
  return () => {
    window.removeEventListener(THEME_EVENT, onChange)
    window.removeEventListener('storage', onChange)
    mq.removeEventListener('change', onChange)
  }
}

/**
 * Theme state for toggles. On the server both values are null, so toggles
 * render a neutral placeholder and never guess the wrong icon.
 */
export function useTheme() {
  const pref = useSyncExternalStore<ThemePref | null>(subscribe, readThemePref, () => null)
  const resolved = useSyncExternalStore<'light' | 'dark' | null>(subscribe, resolvedTheme, () => null)

  // Auto can flip when the device switches to dark at night; keep the browser bar in step.
  useEffect(() => {
    if (resolved) syncThemeColor()
  }, [resolved])

  const setPref = useCallback((next: ThemePref) => {
    applyThemePref(next)
    // Save to the profile when signed in. Failure is fine: localStorage already has it.
    if (!hasSessionCookie(document.cookie)) return
    loadClient().then(async supabase => {
      const { data: { user } } = await supabase.auth.getUser()
      if (user) await supabase.from('profiles').update({ theme_pref: next }).eq('id', user.id)
    }).catch(() => {})
  }, [])

  return { pref, resolved, setPref }
}
