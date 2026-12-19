import type { Metadata } from 'next'
import { LegalPage } from '@/components/marketing/SiteChrome'
import { CONTACT_EMAIL_OR_NULL as EMAIL } from '@/lib/contact'

export const metadata: Metadata = {
  title: 'Terms of use',
  alternates: { canonical: '/terms' },
}

const H = ({ children }: { children: React.ReactNode }) => (
  <h2 className="pt-4 font-display text-[22px] font-semibold text-text">{children}</h2>
)

export default function TermsPage() {
  return (
    <LegalPage title="Terms of use" updated="16 December 2026">
      <p>By using Datiz you agree to these terms. If you do not agree, please do not use the service.</p>

      <H>The service</H>
      <p>
        Datiz offers short daily practice challenges in SQL, Python, Excel and business reasoning. Datiz is in early
        development. Features may change, and the service may sometimes be unavailable.
      </p>

      <H>Your account</H>
      <p>
        Keep your sign in details safe. You are responsible for what happens under your account. You must be at least
        13 years old to use Datiz.
      </p>

      <H>Fair use</H>
      <ul className="list-disc space-y-2 pl-5">
        <li>Do not try to break, overload or get around the security of the service.</li>
        <li>Do not use bots or scripts to sign up, submit answers or game the leaderboard.</li>
        <li>Do not copy the challenge library in bulk or republish it.</li>
      </ul>
      <p>We may suspend accounts that break these rules.</p>

      <H>Content</H>
      <p>
        Challenges, explanations and datasets on Datiz belong to Datiz. All datasets are synthetic and do not describe
        real people or companies. AI explanations are generated automatically and can be wrong. Whether an answer is
        correct is decided by a fixed check, not by the AI.
      </p>

      <H>Early access offer</H>
      <p>
        The first 100 people on the early access list get premium features free for 12 months from the public launch
        date. The offer is personal, cannot be transferred or exchanged for cash, and applies once per person.
      </p>

      <H>Payments</H>
      <p>Datiz is free during early access. If paid plans are added, their price and terms will be shown before you pay.</p>

      <H>No warranty</H>
      <p>
        Datiz is provided as it is. It is a practice tool and does not guarantee any job, exam or interview result. To
        the extent the law allows, we are not liable for indirect losses arising from your use of the service.
      </p>

      <H>Changes and ending</H>
      <p>
        We may update these terms. If a change matters, we will update the date above and tell you by email. You can
        stop using Datiz and ask us to delete your account at any time.
      </p>

      <H>Law</H>
      <p>These terms are governed by the laws of India.</p>

      {EMAIL && (
        <>
          <H>Contact</H>
          <p>
            <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>
          </p>
        </>
      )}
    </LegalPage>
  )
}
