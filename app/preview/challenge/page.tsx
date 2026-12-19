import { notFound } from 'next/navigation'
import { ChallengePreview } from '@/components/challenge/ChallengePreview'

// Local design review only. Production returns 404.
// ?empty=1 shows the no-challenge state, ?fail=1 makes saving fail.
export default async function ChallengePreviewPage({ searchParams }: { searchParams: Promise<{ empty?: string; fail?: string }> }) {
  if (process.env.NODE_ENV === 'production') notFound()
  const { empty, fail } = await searchParams
  return <ChallengePreview empty={empty === '1'} fail={fail === '1'} />
}
