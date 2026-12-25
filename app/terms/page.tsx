import type { Metadata } from 'next'
import { AI_EXPLAIN_LIVE } from '@/lib/features'
import { LegalPage } from '@/components/marketing/SiteChrome'

export const metadata: Metadata = {
  title: 'Terms of use',
  alternates: { canonical: '/terms' },
}

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="25 December 2026">
      <p>By using Datiz you agree to these terms.</p>
      <ul className="list-disc space-y-2 pl-5">
        <li>Datiz is a practice tool in early development. Features may change and it may sometimes be down.</li>
        <li>Keep your sign in details safe. You must be at least 13 to use Datiz.</li>
        <li>Do not try to break the service, use bots, game the leaderboard or copy the puzzles in bulk.</li>
        <li>
          All data in the puzzles and questions is made up. {AI_EXPLAIN_LIVE && 'AI explanations can be wrong. '}Whether your
          answer is right is decided by a fixed check, not by AI.
        </li>
        <li>Datiz is provided as it is, with no guarantee of any job, exam or interview result.</li>
        <li>We may update these terms. If a change matters, we will update the date above.</li>
      </ul>
    </LegalPage>
  )
}
