import { practiceFirst } from '@/lib/practice'
import { createClient } from '@/lib/supabase/server'
import { dayCount, liveStreak, localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { TopNav } from '@/components/nav/TopNav'
import { Card } from '@/components/ui/Card'
import { xpToNextLevel } from '@/lib/constants'
import { buttonClass } from '@/components/ui/Button'

const TRACK_LABELS: Record<string, string> = {
  sql: 'SQL',
  python: 'Python',
  excel: 'Excel',
  biz: 'Business Case',
}

export default async function ProfilePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: streak }, { data: attempts }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('streaks').select('*').eq('user_id', user.id).maybeSingle(),
    supabase.from('user_attempts')
      .select('*, challenges(track, difficulty)')
      .eq('user_id', user.id)
      .order('attempted_at', { ascending: false }),
  ])

  const xpInfo = xpToNextLevel(profile?.xp_total ?? 0)

  const totalAttempts = attempts?.length ?? 0
  const correct = attempts?.filter(a => a.is_correct).length ?? 0
  const accuracy = totalAttempts > 0 ? Math.round((correct / totalAttempts) * 100) : 0

  // Group by track
  const trackStats: Record<string, { total: number; correct: number }> = {}
  for (const a of attempts ?? []) {
    const track = a.challenges?.track ?? 'unknown'
    if (!trackStats[track]) trackStats[track] = { total: 0, correct: 0 }
    trackStats[track].total++
    if (a.is_correct) trackStats[track].correct++
  }

  const today = localDate(new Date(), await learnerTimeZone())
  const practice = practiceFirst(today)
  const currentStreak = liveStreak(streak?.current_streak, streak?.last_active_date, today)
  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  const name = profile?.display_name ?? profile?.username ?? 'Data learner'
  const xpPct = Math.min(100, (xpInfo.current / xpInfo.needed) * 100)

  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <main className="mx-auto w-full max-w-[800px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">

        {/* Profile header */}
        <Card className="mb-4 flex flex-wrap items-start gap-5">
          <div
            aria-hidden="true"
            className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-control font-display text-[26px] font-semibold text-text"
          >
            {name[0].toUpperCase()}
          </div>

          <div className="min-w-[200px] flex-1">
            <h1 className="font-display text-[24px] font-semibold text-text">{name}</h1>
            <p className="mb-3 text-[14px] text-muted">
              @{profile?.username ?? 'user'} · Member since {joinDate}
            </p>

            <div className="mb-2 flex justify-between text-[14px]">
              <span className="font-semibold text-text">Level {xpInfo.level}</span>
              <span className="text-muted">{xpInfo.current} of {xpInfo.needed} XP</span>
            </div>
            <div
              className="h-2 overflow-hidden rounded-full border border-control"
              role="progressbar"
              aria-label={`Level ${xpInfo.level} progress`}
              aria-valuemin={0}
              aria-valuemax={xpInfo.needed}
              aria-valuenow={xpInfo.current}
            >
              <div className="h-full bg-text" style={{ width: `${xpPct}%` }} />
            </div>
          </div>

          <Link href="/settings" className={buttonClass({ variant: 'outline', size: 'sm' })}>
            Settings
          </Link>
        </Card>

        {/* Stats */}
        <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
          {[
            { label: 'Total XP', value: (profile?.xp_total ?? 0).toLocaleString(), streak: false },
            { label: 'Accuracy', value: `${accuracy}%`, streak: false },
            { label: 'Streak', value: dayCount(currentStreak), streak: true },
            { label: 'Best streak', value: dayCount(streak?.longest_streak ?? 0), streak: false },
          ].map(({ label, value, streak: isStreak }) => (
            <div key={label} className="rounded-card border border-border bg-card px-4 py-4">
              <div className={`font-display text-[24px] font-semibold ${isStreak ? 'text-streak' : 'text-text'}`}>{value}</div>
              <div className="text-[13px] text-muted">{label}</div>
            </div>
          ))}
        </div>

        {/* Track breakdown */}
        {Object.keys(trackStats).length > 0 && (
          <Card className="mb-4">
            <h2 className="mb-4 font-display text-[18px] font-semibold text-text">Performance by track</h2>
            <ul className="flex flex-col gap-4">
              {Object.entries(trackStats).map(([track, stats]) => {
                const pct = Math.round((stats.correct / stats.total) * 100)
                const label = TRACK_LABELS[track] ?? track.toUpperCase()
                return (
                  <li key={track}>
                    <div className="mb-1.5 flex justify-between text-[14px]">
                      <span className="font-semibold text-text">{label}</span>
                      <span className="text-muted">{stats.correct} of {stats.total} correct · {pct}%</span>
                    </div>
                    <div className="h-2 overflow-hidden rounded-full border border-control" aria-hidden="true">
                      <div className="h-full bg-text" style={{ width: `${pct}%` }} />
                    </div>
                  </li>
                )
              })}
            </ul>
          </Card>
        )}

        {/* Empty state */}
        {totalAttempts === 0 && (
          <Card className="px-6 py-10 text-center">
            <h2 className="font-display text-[20px] font-semibold text-text">Nothing here yet</h2>
            <p className="mx-auto mt-2 mb-6 max-w-[38ch] text-[15px] text-muted">
              {practice ? 'Answer your first Practice question' : 'Finish your first puzzle'} and your stats show up here.
            </p>
            <Link href={practice ? '/challenge' : '/today'} className={buttonClass({ size: 'lg' })}>
              {practice ? 'Go to Practice' : "Play today's puzzle"}
            </Link>
          </Card>
        )}
      </main>
    </div>
  )
}
