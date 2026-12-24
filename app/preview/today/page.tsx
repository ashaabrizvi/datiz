import { notFound } from 'next/navigation'
import { TodayView } from '@/components/puzzle/TodayView'
import { addDays } from '@/lib/puzzles/date'
import { toPublic } from '@/lib/puzzles/types'
import { SQL_PUZZLES } from '@/puzzles/sql'

// Local design review only. Production returns 404. Answers need DATIZ_LOCAL_PUZZLES=1.
// ?empty=1 shows yesterday's puzzle with its label, ?fail=1 makes answering fail,
// ?prelaunch=1 shows the pre-launch state, ?auth=1 shows the signed-in navigation,
// ?auth=1&email=1 also offers the daily email after an answer.
export default async function TodayPreviewPage({ searchParams }: { searchParams: Promise<{ empty?: string; fail?: string; prelaunch?: string; auth?: string; email?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { empty, fail, prelaunch, auth, email } = await searchParams
  const today = new Date().toISOString().slice(0, 10)
  const base = SQL_PUZZLES[empty === '1' ? 12 : 13]
  const puzzle = { ...toPublic(base), publishDate: empty === '1' ? addDays(today, -1) : today }
  return (
    <TodayView
      today={prelaunch === '1' ? null : { puzzle, isToday: empty !== '1', date: today }}
      date={today}
      prelaunch={prelaunch === '1'}
      signedIn={auth === '1'}
      prior={null}
      reminder={email === '1' ? { on: false, zone: null } : null}
      answerUrl={fail === '1' ? '/api/puzzle/answer-unavailable' : undefined}
    />
  )
}
