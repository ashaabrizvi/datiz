import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import Link from 'next/link'
import { TopNav } from '@/components/nav/TopNav'
import { Card } from '@/components/ui/Card'
import { xpToNextLevel } from '@/lib/constants'

const TRACK_COLORS: Record<string, string> = {
  sql: 'var(--track-sql)',
  python: 'var(--track-python)',
  excel: 'var(--track-excel)',
  biz: 'var(--track-biz)',
}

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

  const joinDate = new Date(user.created_at).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)' }}>
      <TopNav isAuth />
      <main style={{ maxWidth: 800, margin: '0 auto', padding: '48px 24px' }}>

        {/* Profile Header */}
        <Card style={{ marginBottom: 20, display: 'flex', alignItems: 'flex-start', gap: 24, flexWrap: 'wrap' }}>
          {/* Avatar */}
          <div style={{
            width: 72, height: 72, borderRadius: '50%',
            background: 'var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0,
            fontFamily: 'var(--font-display)', fontSize: 28, color: 'var(--on-accent)',
          }}>
            {(profile?.username ?? profile?.display_name ?? 'U')[0].toUpperCase()}
          </div>

          <div style={{ flex: 1, minWidth: 200 }}>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 4 }}>
              {profile?.display_name ?? profile?.username ?? 'Data Learner'}
            </h1>
            <p style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)', letterSpacing: '0.06em', marginBottom: 12 }}>
              @{profile?.username ?? 'user'} · Member since {joinDate}
            </p>
            <Link href="/settings" className="mb-3 inline-flex h-9 items-center rounded-full border border-border bg-card px-4 text-[13px] font-semibold text-text hover:border-accent">
              Settings
            </Link>

            {/* XP bar */}
            <div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--accent)' }}>Level {xpInfo.level}</span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: 11, color: 'var(--muted)' }}>{xpInfo.current}/{xpInfo.needed} XP to next level</span>
              </div>
              <div style={{ background: 'var(--bg)', borderRadius: 4, height: 5, overflow: 'hidden' }}>
                <div style={{
                  background: 'var(--accent)', height: '100%', borderRadius: 4,
                  width: `${Math.min(100, (xpInfo.current / xpInfo.needed) * 100)}%`,
                  transition: 'width 0.6s ease',
                }} />
              </div>
            </div>
          </div>
        </Card>

        {/* Stats Row */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }} className="max-md:grid-cols-2">
          {[
            { label: 'Total XP', value: (profile?.xp_total ?? 0).toLocaleString(), color: 'var(--accent)' },
            { label: 'Accuracy', value: `${accuracy}%`, color: accuracy >= 70 ? 'var(--success-text)' : 'var(--text)' },
            { label: 'Streak', value: `${streak?.current_streak ?? 0}d`, color: 'var(--accent)' },
            { label: 'Best Streak', value: `${streak?.longest_streak ?? 0}d`, color: 'var(--text)' },
          ].map(({ label, value, color }) => (
            <Card key={label} style={{ textAlign: 'center' }}>
              <div style={{ fontFamily: 'var(--font-display)', fontSize: 26, color, marginBottom: 4 }}>{value}</div>
              <div style={{ fontFamily: 'var(--font-mono)', fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.1em', color: 'var(--muted)' }}>{label}</div>
            </Card>
          ))}
        </div>

        {/* Track Breakdown */}
        {Object.keys(trackStats).length > 0 && (
          <Card style={{ marginBottom: 20 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 20 }}>Performance by Track</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              {Object.entries(trackStats).map(([track, stats]) => {
                const pct = Math.round((stats.correct / stats.total) * 100)
                const color = TRACK_COLORS[track] ?? 'var(--accent)'
                return (
                  <div key={track}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6 }}>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color }}>
                        {TRACK_LABELS[track] ?? track.toUpperCase()}
                      </span>
                      <span style={{ fontFamily: 'var(--font-mono)', fontSize: 12, color: 'var(--muted)' }}>
                        {stats.correct}/{stats.total} · {pct}%
                      </span>
                    </div>
                    <div style={{ background: 'var(--bg)', borderRadius: 4, height: 5, overflow: 'hidden' }}>
                      <div style={{ background: color, height: '100%', borderRadius: 4, width: `${pct}%`, transition: 'width 0.6s ease' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </Card>
        )}

        {/* No activity state */}
        {totalAttempts === 0 && (
          <Card style={{ textAlign: 'center', padding: '40px 24px' }}>
            <div style={{ fontSize: 32, marginBottom: 12 }}>🎯</div>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 17, marginBottom: 8 }}>No challenges completed yet</p>
            <p style={{ fontSize: 14, color: 'var(--muted)', marginBottom: 20 }}>Complete your first challenge to see your performance stats here.</p>
            <Link href="/challenge" style={{
              display: 'inline-flex', alignItems: 'center',
              background: 'var(--accent)', color: 'var(--on-accent)',
              fontFamily: 'var(--font-sans)', fontSize: 14, fontWeight: 500,
              padding: '10px 20px', borderRadius: 10, textDecoration: 'none',
            }}>Start Today&apos;s Challenge →</Link>
          </Card>
        )}
      </main>
    </div>
  )
}
