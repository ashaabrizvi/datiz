'use client'
import { useState } from 'react'
import { buttonClass } from '@/components/ui/Button'
import { CheckIcon } from '@/components/ui/Icons'
import { copyText } from '@/lib/share/copy'
import { dailyPostText, imageDescription } from '@/lib/share/daily'
import { useCard } from './useCard'

/** Yesterday's puzzle as an image to save, with the words to post next to it. */
export function DailyCard({ number, prompt, aiQuery, siteUrl }: { number: number; prompt: string; aiQuery: string; siteUrl: string }) {
  const { card, failed } = useCard({ number, prompt, aiQuery, host: new URL(siteUrl).host })
  const [copied, setCopied] = useState<'post' | 'alt' | 'failed' | null>(null)
  const post = dailyPostText({ number, siteUrl })
  const alt = imageDescription({ number, prompt, aiQuery })

  async function copy(which: 'post' | 'alt') {
    const ok = await copyText(which === 'post' ? post : alt)
    setCopied(ok ? which : 'failed')
    window.setTimeout(() => setCopied(null), 2500)
  }

  return (
    <div className="space-y-5">
      {card ? (
        // eslint-disable-next-line @next/next/no-img-element -- a local blob, nothing to optimise
        <img src={card.url} alt={alt} width={1080} height={1350} className="h-auto w-full max-w-[420px] rounded-card border border-border" />
      ) : failed ? (
        <p role="alert" className="text-[15px] text-text">Could not make the image. Reload the page to try again.</p>
      ) : (
        <div className="aspect-[4/5] w-full max-w-[420px] rounded-card border border-border bg-card" aria-hidden="true" />
      )}
      <div className="flex flex-col gap-3 sm:flex-row">
        {card && (
          <a href={card.url} download={card.file.name} className={buttonClass({ size: 'lg' })}>
            Save image
          </a>
        )}
        <button type="button" onClick={() => copy('post')} className={buttonClass({ variant: 'outline', size: 'lg' })}>
          {copied === 'post' ? <><CheckIcon /> Copied</> : 'Copy post text'}
        </button>
        <button type="button" onClick={() => copy('alt')} className={buttonClass({ variant: 'outline', size: 'lg' })}>
          {copied === 'alt' ? <><CheckIcon /> Copied</> : 'Copy image description'}
        </button>
      </div>
      <p className={copied === 'failed' ? 'text-[15px] text-text' : 'sr-only'} role="status">
        {copied === 'failed' ? 'Could not copy. Try again.' : copied ? 'Copied' : ''}
      </p>
      <section aria-labelledby="post-heading" className="rounded-card border border-border bg-card p-5">
        <h2 id="post-heading" className="mb-2 text-[13px] font-semibold text-muted">Post text</h2>
        <p className="text-[15px] leading-relaxed break-words whitespace-pre-line text-text">{post}</p>
      </section>
    </div>
  )
}
