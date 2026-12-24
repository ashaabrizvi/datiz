'use client'
import { useEffect, useState } from 'react'
import type { CardData } from '@/lib/share/card'

export interface Card {
  url: string
  file: File
}

/**
 * Makes the share image ahead of time. Phones only open the share sheet straight
 * after a tap, so the image must be ready before the button is pressed.
 * The drawing code loads only when a card is needed.
 */
export function useCard(data: CardData): { card: Card | null; failed: boolean } {
  const [card, setCard] = useState<Card | null>(null)
  const [failed, setFailed] = useState(false)
  const key = JSON.stringify(data)

  useEffect(() => {
    let stale = false
    let url: string | null = null
    const make = async () => {
      const input = JSON.parse(key) as CardData
      const { renderCard, cardFileName } = await import('@/lib/share/card')
      const blob = await renderCard(input)
      if (stale) return
      if (!blob) return setFailed(true)
      setFailed(false)
      url = URL.createObjectURL(blob)
      setCard({ url, file: new File([blob], cardFileName(input.number), { type: 'image/png' }) })
    }
    make().catch(() => {
      if (!stale) setFailed(true)
    })
    return () => {
      stale = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [key])

  return { card, failed }
}
