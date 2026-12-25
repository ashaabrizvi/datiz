import { xpToNextLevel } from '@/lib/constants'
import { liveStreak, localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { DashboardView } from '@/components/dashboard/DashboardView'

export default async function DashboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const [{ data: profile }, { data: streak }, { data: recentAttempts }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).single(),
    supabase.from('streaks').select('*').eq('user_id', user.id).maybeSingle(),
    supabase.from('user_attempts')
      .select('*, challenges(title, track, difficulty)')
      .eq('user_id', user.id)
      .order('attempted_at', { ascending: false })
      .limit(10),
  ])

  const xpInfo = xpToNextLevel(profile?.xp_total ?? 0)
  const totalAttempts = recentAttempts?.length ?? 0
  const correctCount = recentAttempts?.filter(a => a.is_correct).length ?? 0
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 0
  // The learner's own calendar, the same one streaks use.
  const tz = await learnerTimeZone()
  const today = localDate(new Date(), tz)
  // Only an on-time daily puzzle sets this date, so later Practice answers cannot hide it.
  const completedToday = Boolean(streak?.last_active_date && streak.last_active_date >= today)

  return (
    <DashboardView
      name={profile?.display_name ?? profile?.username ?? 'friend'}
      xpTotal={profile?.xp_total ?? 0}
      xpInfo={xpInfo}
      accuracy={accuracy}
      today={today}
      currentStreak={liveStreak(streak?.current_streak, streak?.last_active_date, today)}
      longestStreak={streak?.longest_streak ?? 0}
      lastActiveDate={streak?.last_active_date ?? null}
      completedToday={completedToday}
      attempts={(recentAttempts ?? []).map(a => ({
        id: a.id,
        title: a.challenges?.title ?? 'Challenge',
        track: a.challenges?.track ?? '',
        difficulty: a.challenges?.difficulty ?? '',
        isCorrect: Boolean(a.is_correct),
        xpEarned: a.xp_earned ?? 0,
        attemptedOn: localDate(new Date(a.attempted_at), tz),
      }))}
    />
  )
}
