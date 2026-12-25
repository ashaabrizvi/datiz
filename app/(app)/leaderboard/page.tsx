import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PRACTICE_LIVE } from '@/lib/features'
import { practiceFirst } from '@/lib/practice'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { TopNav } from '@/components/nav/TopNav'
import Link from 'next/link'
import { Card } from '@/components/ui/Card'
import { buttonClass } from '@/components/ui/Button'

interface LeaderboardRow {
  id: string
  username: string
  level: number
  weekly_xp: number
  correct_count: number
  current_streak: number
}

export default async function LeaderboardPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data } = await supabase.rpc('leaderboard_week', { p_limit: 50 })
  const rows = (data ?? []) as LeaderboardRow[]
  const practice = practiceFirst(localDate(new Date(), await learnerTimeZone()))

  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <main className="mx-auto w-full max-w-[760px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">
        <div className="mb-6">
          <p className="mb-1 text-[14px] text-muted">This week</p>
          <h1 className="font-display text-[30px] font-semibold text-text sm:text-[34px]">Leaderboard</h1>
        </div>

        <Card flush>
          {!rows?.length ? (
            <div className="px-6 py-10 text-center">
              <h2 className="font-display text-[20px] font-semibold text-text">No scores yet this week</h2>
              <p className="mx-auto mt-2 mb-6 max-w-[36ch] text-[15px] text-muted">
                Answer {practice ? 'a Practice question' : PRACTICE_LIVE ? "today's puzzle or a Practice question" : "today's puzzle"} and your name goes on the board.
              </p>
              <Link href={practice ? '/challenge' : '/today'} className={buttonClass({ size: 'lg' })}>
                {practice ? 'Go to Practice' : "Play today's puzzle"}
              </Link>
            </div>
          ) : (
            <table className="w-full border-collapse text-left">
              <caption className="sr-only">Weekly XP leaderboard</caption>
              <thead>
                <tr className="border-b border-border text-[13px] text-muted">
                  <th scope="col" className="w-12 px-4 py-3 font-medium sm:px-6">#</th>
                  <th scope="col" className="px-2 py-3 font-medium">Player</th>
                  <th scope="col" className="px-2 py-3 text-right font-medium">XP</th>
                  <th scope="col" className="hidden px-2 py-3 text-right font-medium sm:table-cell">Correct</th>
                  <th scope="col" className="px-4 py-3 text-right font-medium sm:px-6">Streak</th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, i) => {
                  const isMe = row.id === user.id
                  return (
                    <tr key={row.id} className="border-b border-border text-[15px] last:border-b-0" aria-current={isMe ? 'true' : undefined}>
                      <td className="px-4 py-3 font-mono text-muted sm:px-6">{i + 1}</td>
                      {/* w-full with max-w-0 lets this column shrink, so a long name is cut instead of widening the page. */}
                      <td className="w-full max-w-0 px-2 py-3">
                        <div className="flex items-center gap-2">
                          <span title={row.username} className={`truncate ${isMe ? 'font-semibold text-text' : 'text-text'}`}>{row.username}</span>
                          {isMe && <span className="shrink-0 rounded-control border border-control px-1.5 text-[12px] font-semibold text-chip">You</span>}
                        </div>
                        <div className="text-[13px] text-muted">Level {row.level}</div>
                      </td>
                      <td className="px-2 py-3 text-right font-mono text-text">{row.weekly_xp}</td>
                      <td className="hidden px-2 py-3 text-right font-mono text-text sm:table-cell">{row.correct_count}</td>
                      <td className="px-4 py-3 text-right font-mono sm:px-6">
                        <span className="text-streak">{row.current_streak}</span>
                        <span className="sr-only">{row.current_streak === 1 ? ' day' : ' days'}</span>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </Card>
      </main>
    </div>
  )
}
