import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { FirstChallenge } from '@/components/marketing/FirstChallenge'
import { EarlyAccessForm } from '@/components/marketing/EarlyAccessForm'
import { LandingView } from '@/components/marketing/LandingView'
import { EARLY_OFFER_SEATS, TAGLINE, TAGLINE_2 } from '@/lib/site'

const TRACKS = [
  { tag: 'SQL', name: 'SQL', desc: 'Joins, aggregates, CTEs and window functions on realistic tables.', color: 'var(--color-track-sql)' },
  { tag: 'PY', name: 'Python (pandas)', desc: 'Filter, group, merge and reshape DataFrames.', color: 'var(--color-track-python)' },
  { tag: 'XL', name: 'Excel', desc: 'Lookups, SUMIFS, pivot tables and the formulas analysts use daily.', color: 'var(--color-track-excel)' },
  { tag: 'BIZ', name: 'Business Case', desc: 'Metrics, sizing and structured reasoning about a business question.', color: 'var(--color-track-biz)' },
]

const STEPS = [
  { n: '01', title: 'One challenge a day', desc: 'About five minutes. Short enough to keep, hard enough to count.' },
  { n: '02', title: 'Catch what the AI got wrong', desc: 'AI Review challenges show you AI-written work with a subtle flaw. Find it, fix it, explain it.' },
  { n: '03', title: 'Keep the streak', desc: 'Streaks and XP keep you coming back. Miss a day and a monthly streak freeze has your back.' },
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
        {/* Hero */}
        <section className="mx-auto max-w-[860px] px-4 pt-14 pb-10 text-center sm:px-6 sm:pt-20">
          <p className="mb-5 font-(family-name:--font-mono) text-[11px] uppercase tracking-[0.18em] text-(--color-gold)">
            Daily practice for data work
          </p>
          <h1 className="mb-5 font-(family-name:--font-serif) text-[clamp(34px,6vw,60px)] leading-[1.1] tracking-[-0.02em]">
            {TAGLINE}
          </h1>
          <p className="mx-auto mb-8 max-w-[560px] text-[18px] leading-relaxed text-(--color-text-accent)">
            {TAGLINE_2}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            <a href="#try" className="rounded-(--radius-card) bg-(--color-gold) px-7 py-3.5 text-[14px] font-medium text-(--color-bg) hover:opacity-85">
              Try today&apos;s challenge
            </a>
            <a href="#early-access" className="rounded-(--radius-card) border border-(--color-border) px-7 py-3.5 text-[14px] text-(--color-text-accent) hover:border-(--color-gold)">
              Join early access
            </a>
          </div>
          <p className="mt-4 font-(family-name:--font-mono) text-[12px] text-(--color-text-muted)">
            No sign up needed to try. Free plan forever.
          </p>
        </section>

        {/* First challenge */}
        <section id="try" className="mx-auto max-w-[720px] scroll-mt-20 px-4 pb-20 sm:px-6">
          <FirstChallenge />
        </section>

        {/* How it works */}
        <section className="border-t border-(--color-border)">
          <div className="mx-auto max-w-[1000px] px-4 py-20 sm:px-6">
            <h2 className="mb-12 text-center font-(family-name:--font-serif) text-[clamp(26px,4vw,38px)]">How Datiz works</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {STEPS.map(s => (
                <div key={s.n} className="rounded-(--radius-card) border border-(--color-border) bg-(--color-bg-card) p-6">
                  <div className="mb-3 font-(family-name:--font-mono) text-[12px] text-(--color-gold)">{s.n}</div>
                  <h3 className="mb-2 font-(family-name:--font-serif) text-[19px]">{s.title}</h3>
                  <p className="text-[14px] leading-relaxed text-(--color-text-muted)">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tracks */}
        <section className="border-t border-(--color-border)">
          <div className="mx-auto max-w-[1000px] px-4 py-20 sm:px-6">
            <h2 className="mb-3 text-center font-(family-name:--font-serif) text-[clamp(26px,4vw,38px)]">Four tracks at launch</h2>
            <p className="mx-auto mb-12 max-w-[560px] text-center text-[15px] text-(--color-text-muted)">
              Every track includes AI Review mode. AI writes the query or analysis, you find the flaw.
            </p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              {TRACKS.map(t => (
                <div key={t.name} className="rounded-(--radius-card) border border-(--color-border) bg-(--color-bg-card) p-5">
                  <div className="mb-3 font-(family-name:--font-mono) text-[11px]" style={{ color: t.color }}>{t.tag}_</div>
                  <h3 className="mb-2 font-(family-name:--font-serif) text-[18px]">{t.name}</h3>
                  <p className="text-[13px] leading-relaxed text-(--color-text-muted)">{t.desc}</p>
                </div>
              ))}
            </div>
            <div className="mt-4 rounded-(--radius-card) border border-[rgba(201,169,110,0.4)] bg-[rgba(201,169,110,0.06)] p-5 sm:flex sm:items-center sm:gap-6">
              <div className="mb-2 font-(family-name:--font-mono) text-[11px] whitespace-nowrap text-(--color-gold) sm:mb-0">AI REVIEW</div>
              <p className="text-[14px] leading-relaxed text-(--color-text-accent)">
                AI tools write a lot of queries now. The skill that matters is spotting when they are wrong.
                AI Review challenges train exactly that, in every track.
              </p>
            </div>
          </div>
        </section>

        {/* Audience */}
        <section className="border-t border-(--color-border)">
          <div className="mx-auto max-w-[1000px] px-4 py-20 sm:px-6">
            <h2 className="mb-12 text-center font-(family-name:--font-serif) text-[clamp(26px,4vw,38px)]">Who it is for</h2>
            <div className="grid gap-5 md:grid-cols-3">
              {AUDIENCE.map(a => (
                <div key={a.who} className="border-l-2 border-(--color-gold) pl-5">
                  <h3 className="mb-2 text-[16px] font-medium">{a.who}</h3>
                  <p className="text-[14px] leading-relaxed text-(--color-text-muted)">{a.why}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Early access */}
        <section id="early-access" className="scroll-mt-14 border-t border-(--color-border) bg-(--color-bg-card)">
          <div className="mx-auto flex max-w-[620px] flex-col items-center px-4 py-20 text-center sm:px-6">
            <p className="mb-4 font-(family-name:--font-mono) text-[11px] uppercase tracking-[0.14em] text-(--color-gold)">Early access</p>
            <h2 className="mb-4 font-(family-name:--font-serif) text-[clamp(26px,4vw,38px)] leading-tight">
              The first {EARLY_OFFER_SEATS} get premium free for 12 months
            </h2>
            <p className="mb-8 max-w-[480px] text-[15px] leading-relaxed text-(--color-text-muted)">
              Join the list and we will email you when Datiz opens. The first {EARLY_OFFER_SEATS} people on the list
              get every premium feature free for a year from launch. The free plan, with one daily challenge and your streak, stays free forever.
            </p>
            <EarlyAccessForm source="landing" />
          </div>
        </section>
      </main>

      <SiteFooter />
    </div>
  )
}
