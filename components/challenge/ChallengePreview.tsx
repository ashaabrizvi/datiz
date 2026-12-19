'use client'
import { TopNav } from '@/components/nav/TopNav'
import { BottomNav } from '@/components/nav/BottomNav'
import { ChallengeScreen } from './ChallengeScreen'
import { FIRST_CHALLENGE, checkFirstChallenge } from '@/lib/firstChallenge'

// Design preview with synthetic data. Only served outside production.
const ids = FIRST_CHALLENGE.options.map(o => o.id)
const answerIx = ids.findIndex(id => checkFirstChallenge(id))

const challenge = {
  id: FIRST_CHALLENGE.id,
  track: 'sql',
  difficulty: 'easy',
  title: 'Catch the AI: revenue since November',
  question: FIRST_CHALLENGE.prompt,
  code_snippet: FIRST_CHALLENGE.aiQuery,
  options: FIRST_CHALLENGE.options.map(o => ({ label: o.id.toUpperCase(), text: o.text })),
  tags: ['operator-precedence', 'filters'],
}

// Three earlier days this week, so the dots show a mix of states.
function earlierThisWeek(): string[] {
  const d = new Date()
  const back = (d.getDay() + 6) % 7
  return [1, 2, 3].filter(n => n <= back).map(n => new Date(d.getTime() - n * 86400000).toISOString())
}

export function ChallengePreview({ empty = false, fail = false }: { empty?: boolean; fail?: boolean }) {
  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <ChallengeScreen
        name="Asha"
        streak={11}
        activeTimestamps={earlierThisWeek()}
        doneToday={false}
        challenge={empty ? null : challenge}
        submit={async selected => {
          if (fail) throw new Error('preview failure')
          return {
            is_correct: checkFirstChallenge(ids[selected]),
            xp_earned: checkFirstChallenge(ids[selected]) ? 15 : 5,
            correct_option: answerIx,
            explanation: FIRST_CHALLENGE.explanation,
            current_streak: 12,
          }
        }}
        explain={async (_selected, onChunk) => {
          onChunk('Read the WHERE clause the way SQL does: AND binds first, so the date filter only sticks to shipped orders.')
        }}
      />
      <BottomNav current="/challenge" />
    </div>
  )
}
