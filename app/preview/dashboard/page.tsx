import { notFound } from 'next/navigation'
import { DashboardView } from '@/components/dashboard/DashboardView'
import { BottomNav } from '@/components/nav/BottomNav'
import { xpToNextLevel } from '@/lib/constants'

// Local design review only, with synthetic data. Production returns 404.
// ?empty=1 shows a brand new learner.
function daysAgo(n: number) {
  return new Date(Date.now() - n * 86400000).toISOString()
}

export default async function DashboardPreviewPage({ searchParams }: { searchParams: Promise<{ empty?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const empty = (await searchParams).empty === '1'
  const day = daysAgo
  const today = daysAgo(0).split('T')[0]

  return (
    <>
      <DashboardView
        today={today}
        name="Asha"
        xpTotal={empty ? 0 : 390}
        xpInfo={xpToNextLevel(empty ? 0 : 390)}
        accuracy={empty ? 0 : 80}
        currentStreak={empty ? 0 : 4}
        longestStreak={empty ? 0 : 9}
        lastActiveDate={empty ? null : today}
        completedToday={!empty}
        attempts={empty ? [] : [
          { id: '1', title: 'Catch the AI: revenue since November', track: 'sql', difficulty: 'easy', isCorrect: true, xpEarned: 15, attemptedOn: day(0).slice(0, 10) },
          { id: '2', title: 'Duplicate rows after a join', track: 'sql', difficulty: 'medium', isCorrect: false, xpEarned: 5, attemptedOn: day(1).slice(0, 10) },
          { id: '3', title: 'COUNT versus COUNT DISTINCT', track: 'sql', difficulty: 'easy', isCorrect: true, xpEarned: 15, attemptedOn: day(2).slice(0, 10) },
        ]}
      />
      <BottomNav current="/dashboard" />
    </>
  )
}
