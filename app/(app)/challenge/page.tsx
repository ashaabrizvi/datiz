import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PRACTICE_LIVE } from '@/lib/features'
import { TopNav } from '@/components/nav/TopNav'
import { ChallengeScreen } from '@/components/challenge/ChallengeScreen'

export default async function ChallengePage() {
  if (!PRACTICE_LIVE) redirect('/today')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const now = new Date()
  const today = now.toISOString().split('T')[0]
  // 8 days back covers this Monday in every time zone.
  const weekAgo = new Date(now.getTime() - 8 * 86400000).toISOString()
  // choices is the option list without the answer key. Grading happens on the server.
  const COLUMNS = 'id, track, difficulty, title, question, code_snippet, tags, options:choices'

  const [{ data: profile }, { data: streak }, { data: recent }, { data: todays }] = await Promise.all([
    supabase.from('profiles').select('display_name, username').eq('id', user.id).maybeSingle(),
    supabase.from('streaks').select('current_streak').eq('user_id', user.id).maybeSingle(),
    supabase.from('user_attempts').select('challenge_id, attempted_at').eq('user_id', user.id).gte('attempted_at', weekAgo),
    supabase.from('challenges').select(COLUMNS).eq('kind', 'practice').eq('published_at', today).maybeSingle(),
  ])

  let challenge = todays
  // No challenge scheduled for today: pick the first one not yet attempted.
  if (!challenge) {
    const [{ data: attempted }, { data: all }] = await Promise.all([
      supabase.from('user_attempts').select('challenge_id').eq('user_id', user.id),
      supabase.from('challenges').select(COLUMNS).eq('kind', 'practice').order('published_at', { ascending: true }).limit(50),
    ])
    const done = new Set(attempted?.map(a => a.challenge_id))
    challenge = all?.find(c => !done.has(c.id)) ?? all?.[0] ?? null
  }

  const fullName = profile?.display_name ?? profile?.username ?? 'friend'
  const timestamps = (recent ?? []).map(a => a.attempted_at as string).filter(Boolean)

  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <ChallengeScreen
        name={fullName.split(' ')[0]}
        streak={streak?.current_streak ?? 0}
        activeTimestamps={timestamps}
        doneToday={false}
        challenge={challenge}
      />
    </div>
  )
}
