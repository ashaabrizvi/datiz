'use client'
import { useEffect } from 'react'
import { trackOnce } from '@/lib/analytics/client'

export function LandingView() {
  useEffect(() => {
    trackOnce('landing_view')
  }, [])
  return null
}
