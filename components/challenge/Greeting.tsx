'use client'
import { useSyncExternalStore } from 'react'

const noop = () => () => {}

function partOfDay(): string {
  const h = new Date().getHours()
  if (h < 5) return 'Good evening'
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

/** "Good morning, Asha" in the learner's own time zone. The server renders "Hello". */
export function Greeting({ name }: { name: string }) {
  const greeting = useSyncExternalStore(noop, partOfDay, () => 'Hello')
  return (
    <h1 className="font-display text-[30px] leading-tight font-semibold text-text sm:text-[34px]">
      {greeting}, {name}
    </h1>
  )
}
