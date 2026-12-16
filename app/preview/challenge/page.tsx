import { notFound } from 'next/navigation'
import { ChallengePreview } from '@/components/challenge/ChallengePreview'

// Local design review only. Production returns 404.
export default function ChallengePreviewPage() {
  if (process.env.NODE_ENV === 'production') notFound()
  return <ChallengePreview />
}
