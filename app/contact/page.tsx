import type { Metadata } from 'next'
import { LegalPage } from '@/components/marketing/SiteChrome'
import { CONTACT_EMAIL } from '@/lib/site'

export const metadata: Metadata = {
  title: 'Contact',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <LegalPage title="Contact" updated="16 December 2026">
      <p>
        Datiz is built by one person. Feedback, bug reports, challenge ideas and privacy requests all go to the same inbox,
        and every email is read.
      </p>
      <p>
        <a
          href={`mailto:${CONTACT_EMAIL}`}
          className="inline-block rounded-full bg-(--accent) px-6 py-3 text-[14px] font-medium text-(--on-accent) hover:opacity-85"
        >
          {CONTACT_EMAIL}
        </a>
      </p>
      <p className="text-(--muted)">
        For a privacy request, such as deleting your data, put &quot;Privacy&quot; in the subject line. We reply within 30 days, usually much sooner.
      </p>
    </LegalPage>
  )
}
