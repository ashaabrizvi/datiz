'use client'
import type { EventName } from './events'

// First party, cookie free analytics. A random id lives in sessionStorage
// and disappears when the tab closes. No IP address is stored.

function sessionId(): string {
  try {
    const key = 'datiz_sid'
    let id = sessionStorage.getItem(key)
    if (!id) {
      id = crypto.randomUUID()
      sessionStorage.setItem(key, id)
    }
    return id
  } catch {
    return 'no-storage'
  }
}

const sentOnce = new Set<string>()

export function track(name: EventName, props: Record<string, string | number | boolean> = {}) {
  try {
    const body = JSON.stringify({
      name,
      props,
      path: window.location.pathname,
      referrer: document.referrer ? new URL(document.referrer).hostname : null,
      session_id: sessionId(),
    })
    const blob = new Blob([body], { type: 'application/json' })
    if (!navigator.sendBeacon?.('/api/events', blob)) {
      fetch('/api/events', { method: 'POST', body, headers: { 'Content-Type': 'application/json' }, keepalive: true }).catch(() => {})
    }
  } catch {
    // Analytics must never break the page.
  }
}

/** Fire an event at most once per page load. */
export function trackOnce(name: EventName, props?: Record<string, string | number | boolean>) {
  if (sentOnce.has(name)) return
  sentOnce.add(name)
  track(name, props)
}
