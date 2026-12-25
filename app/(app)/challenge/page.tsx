import { createClient } from '@/lib/supabase/server'
import { redirect } from 'next/navigation'
import { PRACTICE_LIVE } from '@/lib/features'
import { PRACTICE_TRACKS, practiceFirst, practiceState } from '@/lib/practice'
import { localDate } from '@/lib/puzzles/date'
import { learnerTimeZone } from '@/lib/puzzles/learnerZone'
import { TopNav } from '@/components/nav/TopNav'
import { ChallengeScreen } from '@/components/challenge/ChallengeScreen'

export const metadata = { title: 'Practice' }

export default async function ChallengePage() {
  if (!PRACTICE_LIVE) redirect('/today')
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  // choices is the option list without the answer key. Grading happens on the server.
  const { data: questions, error } = await supabase
    .from('challenges')
    .select('id, track, difficulty, title, question, code_snippet, tags, options:choices')
    .eq('kind', 'practice')
    .in('track', PRACTICE_TRACKS)
  if (error) throw new Error(`practice questions: ${error.message}`)

  const { data: answers, error: answersError } = await supabase
    .from('user_attempts')
    .select('challenge_id, is_correct')
    .eq('user_id', user.id)
    .in('challenge_id', questions.map(q => q.id))
  if (answersError) throw new Error(`practice answers: ${answersError.message}`)

  const { next, total, answered, right } = practiceState(questions, answers)
  const prelaunch = practiceFirst(localDate(new Date(), await learnerTimeZone()))

  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <ChallengeScreen challenge={next} total={total} answered={answered} right={right} prelaunch={prelaunch} />
    </div>
  )
}
