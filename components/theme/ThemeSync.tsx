'use client'
import { useEffect } from 'react'
import { applyThemePref, isThemePref, readThemePref } from '@/lib/theme'

/**
 * Signed-in pages pass the saved profile preference. If this device has a
 * different value (for example a new device), the profile wins.
 */
export function ThemeSync({ pref }: { pref: string | null | undefined }) {
  useEffect(() => {
    if (isThemePref(pref) && pref !== readThemePref()) applyThemePref(pref)
  }, [pref])
  return null
}
