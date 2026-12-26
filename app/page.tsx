import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { TodayPreview } from '@/components/marketing/TodayPreview'
import { EarlyAccessForm } from '@/components/marketing/EarlyAccessForm'
import { LandingView } from '@/components/marketing/LandingView'
import { ProgressPreview } from '@/components/marketing/ProgressPreview'
import { buttonClass } from '@/components/ui/Button'
import { Badge } from '@/components/ui/Badge'
import { CheckIcon } from '@/components/ui/Icons'
import { PRACTICE_LIVE } from '@/lib/features'
import { EARLY_OFFER_SEATS, HEADLINE, SUBLINE } from '@/lib/site'

// Only SQL is live today. The others are marked so nobody signs up expecting them.
const TRACKS = [
  { tag: 'SQL', name: 'SQL', desc: 'Joins, aggregates, CTEs and window functions on realistic tables.', live: true },
  { tag: 'PY', name: 'Python (pandas)', desc: 'Filter, group, merge and reshape DataFrames.', live: false },
  { tag: 'XL', name: 'Excel', desc: 'Lookups, SUMIFS, pivot tables and the formulas analysts use daily.', live: false },
  { tag: 'BIZ', name: 'Business Case', desc: 'Metrics, sizing and structured reasoning about a business question.', live: false },
]

const STEPS = [
  { n: '01', title: 'One puzzle a day', desc: 'The same puzzle for everyone, about 60 seconds. No sign up needed to play.' },
  { n: '02', title: 'Catch what the AI got wrong', desc: 'An AI wrote the query and slipped in one subtle bug. Pick what is wrong, then see the fix and why AI makes that mistake.' },
  { n: '03', title: 'Keep the streak', desc: 'Play each puzzle on its day to build a streak. Sign in to earn XP for correct answers and keep your streak on any device.' },
]

const AUDIENCE = [
  { who: 'Working analysts and engineers', why: 'Stay sharp on the fundamentals you use every week, and get faster at reviewing AI output.' },
  { who: 'Career switchers into data', why: 'Build real skill one rep at a time, with clear explanations when you miss.' },
  { who: 'Job seekers and students', why: 'Practice the kind of questions that show up in data interviews.' },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen">
      <LandingView />
      <SiteHeader />

      <main>
        {/* Hero. Kept short so today's puzzle starts above the fold. */}
        <section className="mx-auto max-w-[760px] px-4 pt-6 pb-6 text-center sm:px-6 sm:pt-10 sm:pb-8">
          <p className="mb-2 text-[14px] font-semibold text-muted">
            Daily puzzle for people who work with data
          </p>
          <h1 className="mb-3 text-balance font-display text-[clamp(28px,4.4vw,44px)] leading-[1.1] font-semibold tracking-[-0.01em] text-text">
            {HEADLINE}
          </h1>
          <p className="mx-auto mb-5 max-w-[520px] text-[16px] leading-relaxed text-text sm:text-[17px]">
            {SUBLINE}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2">
            <a href="/today" className={buttonClass({ size: 'lg' })}>
              Play today&apos;s puzzle
            </a>
            <a href="#early-access" className="inline-flex min-h-12 items-center text-[15px] font-semibold text-accent underline underline-offset-4">
              Join the list
            </a>
          </div>
          <p className="mt-2 text-[13px] text-muted">
            No sign up needed to play.
          </p>
        </section>

        {/* Preview of today's puzzle */}
        <section id="try" aria-label="Today's puzzle" className="mx-auto max-w-[720px] scroll-mt-20 px-4 pb-16 sm:px-6">
          <TodayPreview />
        </section>

        {/* How it works */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1000px] px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="mb-10 text-center font-display text-[clamp(26px,4vw,38px)] font-semibold text-text">How Datiz works</h2>
            <div className="grid gap-4 md:grid-cols-3">
              {STEPS.map(s => (
                <div key={s.n} className="rounded-card border border-border bg-card p-6">
                  <div className="mb-3 font-mono text-[13px] text-muted">{s.n}</div>
                  <h3 className="mb-2 font-display text-[19px] font-semibold text-text">{s.title}</h3>
                  <p className="text-[15px] leading-relaxed text-muted">{s.desc}</p>
                </div>
              ))}
            </div>
            <ProgressPreview />
          </div>
        </section>

        {/* Tracks */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1000px] px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="mb-3 text-center font-display text-[clamp(26px,4vw,38px)] font-semibold text-text">SQL now, more tracks coming</h2>
            <p className="mx-auto mb-10 max-w-[560px] text-center text-[15px] text-muted">
              Daily puzzles start with SQL. Python, Excel and Business Case are coming soon.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRACKS.map(t => (
                <div key={t.name} className="rounded-card border border-border bg-card p-5">
                  <div className="mb-3 flex items-center justify-between gap-2">
                    <span className="font-mono text-[13px] text-muted">{t.tag}</span>
                    {t.live ? (
                      <Badge className="text-text"><CheckIcon size={12} /> Live now</Badge>
                    ) : (
                      <Badge className="text-muted">Coming soon</Badge>
                    )}
                  </div>
                  <h3 className="mb-2 font-display text-[18px] font-semibold text-text">{t.name}</h3>
                  <p className="text-[14px] leading-relaxed text-muted">{t.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-card border border-border bg-card p-5 sm:flex sm:items-center sm:gap-6">
              <div className="mb-2 text-[14px] font-semibold whitespace-nowrap text-text sm:mb-0">AI Review</div>
              <p className="text-[15px] leading-relaxed text-text">
                AI tools write a lot of queries now. The skill that matters is spotting when they are wrong.
                The daily puzzle trains exactly that.
              </p>
            </div>
            {PRACTICE_LIVE && (
              <div className="mt-4 rounded-card border border-border bg-card p-5 sm:flex sm:items-center sm:gap-6">
                <div className="mb-2 text-[14px] font-semibold whitespace-nowrap text-text sm:mb-0">Practice</div>
                <p className="text-[15px] leading-relaxed text-text">
                  Want more than the daily puzzle? Practice is a short set of SQL questions. Answer them any time with a free account.{' '}
                  <a href="/challenge" className="font-semibold text-accent underline underline-offset-4">Go to Practice</a>
                </p>
              </div>
            )}
          </div>
        </section>

        {/* Audience */}
        <section className="border-t border-border">
          <div className="mx-auto max-w-[1000px] px-4 py-16 sm:px-6 sm:py-20">
            <h2 className="mb-10 text-center font-display text-[clamp(26px,4vw,38px)] font-semibold text-text">Who it is for</h2>
            <div className="grid gap-6 md:grid-cols-3">
              {AUDIENCE.map(a => (
                <div key={a.who} className="border-l-2 border-control pl-5">
                  <h3 className="mb-2 text-[16px] font-semibold text-text">{a.who}</h3>
                  <p className="text-[15px] leading-relaxed text-muted">{a.why}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* The list */}
        <section id="early-access" className="scroll-mt-16 border-t border-border bg-card">
          <div className="mx-auto flex max-w-[620px] flex-col items-center px-4 py-16 text-center sm:px-6 sm:py-20">
            <p className="mb-3 text-[14px] font-semibold text-muted">Join the list</p>
            <h2 className="mb-4 font-display text-[clamp(26px,4vw,38px)] leading-tight font-semibold text-text">
              The first {EARLY_OFFER_SEATS} get the paid plan free for 12 months
            </h2>
            <p className="mb-8 max-w-[480px] text-[15px] leading-relaxed text-muted">
              Datiz is free to play. We plan to add a paid plan later. The first {EARLY_OFFER_SEATS} people on this list
              get it free for 12 months from the day it starts. The daily puzzle and your streak stay free forever.
            </p>
            <EarlyAccessForm source="landing" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
