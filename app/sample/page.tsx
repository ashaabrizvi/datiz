import type { Metadata } from 'next'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { SampleChallenge } from '@/components/marketing/SampleChallenge'
import { EarlyAccessForm } from '@/components/marketing/EarlyAccessForm'
import { launchLabel } from '@/lib/launch'
import { LAUNCH_DATE } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Preview puzzle',
  description: 'Try a sample Datiz puzzle: an AI wrote a SQL query with one subtle bug. Can you spot it?',
  alternates: { canonical: '/sample' },
}

// A sample puzzle people can play before daily puzzles launch. No sign up needed.
export default function SamplePage() {
  return (
    <div className="min-h-screen bg-bg">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-16 sm:px-6 sm:pt-10">
        <h1 className="mb-1 font-display text-[26px] font-semibold text-text">Preview puzzle</h1>
        <p className="mb-5 text-[15px] text-muted">One new puzzle a day from {launchLabel()} {LAUNCH_DATE.slice(0, 4)}. This one shows how they work.</p>
        <SampleChallenge />
        <section id="early-access" className="mt-8 scroll-mt-20 rounded-card border border-border bg-card p-6 text-center">
          <h2 className="mb-2 font-display text-[22px] font-semibold text-text">Want more like this?</h2>
          <p className="mx-auto mb-5 max-w-[440px] text-[15px] text-muted">Join the list for news about Datiz.</p>
          <div className="flex justify-center">
            <EarlyAccessForm source="sample" />
          </div>
        </section>
      </main>
      <SiteFooter />
    </div>
  )
}
