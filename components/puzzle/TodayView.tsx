import Link from 'next/link'
import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { EarlyAccessForm } from '@/components/marketing/EarlyAccessForm'
import { BottomNav } from '@/components/nav/BottomNav'
import { TopNav } from '@/components/nav/TopNav'
import { LearnerDay } from '@/components/puzzle/useLearnerDay'
import { TodayPuzzle } from '@/components/puzzle/TodayPuzzle'
import { buttonClass } from '@/components/ui/Button'
import { ArrowIcon } from '@/components/ui/Icons'
import { launchLabel } from '@/lib/launch'
import type { AnswerResult, PublicPuzzle } from '@/lib/puzzles/types'
import { SITE_URL } from '@/lib/site'

export interface TodayViewProps {
  today: { puzzle: PublicPuzzle; isToday: boolean; date: string } | null
  /** The learner's date the server used. */
  date: string
  /** True before launch day, when there is no puzzle to serve yet. */
  prelaunch: boolean
  signedIn: boolean
  prior: AnswerResult | null
  answerUrl?: string
}

/** The /today page body, shared with the local design preview. */
export function TodayView({ today, date, prelaunch, signedIn, prior, answerUrl }: TodayViewProps) {
  return (
    <div className="min-h-screen bg-bg">
      {/* Signed-in visitors keep the app navigation; everyone else sees the site header. */}
      {signedIn ? <TopNav isAuth /> : <SiteHeader />}
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">
        {!today && <LearnerDay date={date} />}
        {today ? (
          <TodayPuzzle
            // Remount when the server picks a different puzzle (for example after the time zone is known).
            key={today.puzzle.number}
            puzzle={today.puzzle}
            isToday={today.isToday}
            date={today.date}
            signedIn={signedIn}
            prior={prior}
            siteUrl={SITE_URL}
            answerUrl={answerUrl}
          />
        ) : prelaunch ? (
          <PreLaunch />
        ) : (
          <div className="rounded-card border border-border bg-card p-6 text-center">
            <h1 className="mb-2 font-display text-[24px] font-semibold text-text">No puzzle today</h1>
            <p className="mb-5 text-[15px] text-muted">The next one is on its way. Come back tomorrow.</p>
            <Link href="/sample" className={buttonClass({ variant: 'outline', size: 'lg' })}>Try the preview puzzle</Link>
          </div>
        )}
      </main>
      <SiteFooter />
      {/* Room so the fixed phone nav never covers the footer. */}
      {signedIn && <div aria-hidden="true" className="h-20 md:hidden" />}
      {signedIn && <BottomNav />}
    </div>
  )
}

function PreLaunch() {
  return (
    <>
      <div className="rounded-card border border-border bg-card p-6 text-center">
        <h1 className="mb-4 font-display text-[26px] font-semibold text-text">Launching {launchLabel()}.</h1>
        <Link href="/sample" className={buttonClass({ size: 'lg' })}>
          Try a preview puzzle now. <ArrowIcon />
        </Link>
      </div>
      <section id="early-access" aria-labelledby="today-early-access" className="mt-4 scroll-mt-20 rounded-card border border-border bg-card p-6 text-center">
        <h2 id="today-early-access" className="mb-2 font-display text-[20px] font-semibold text-text">Join the list</h2>
        <p className="mx-auto mb-5 max-w-[440px] text-[15px] text-muted">Daily puzzles start on {launchLabel()}. Join the list for news about Datiz.</p>
        <div className="flex justify-center">
          <EarlyAccessForm source="today" />
        </div>
      </section>
    </>
  )
}
