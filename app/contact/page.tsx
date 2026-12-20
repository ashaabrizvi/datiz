import type { Metadata } from 'next'
import { LegalPage } from '@/components/marketing/SiteChrome'
import { CONTACT_EMAIL_OR_NULL as EMAIL } from '@/lib/contact'
import { buttonClass } from '@/components/ui/Button'

export const metadata: Metadata = {
  title: 'Contact',
  alternates: { canonical: '/contact' },
}

export default function ContactPage() {
  return (
    <LegalPage title="Contact" updated="20 December 2026">
      <p>For feedback, bug reports, puzzle ideas or privacy requests, email us.</p>
      {EMAIL ? (
        <p>
          <a href={`mailto:${EMAIL}`} className={buttonClass({ size: 'lg' })}>
            {EMAIL}
          </a>
        </p>
      ) : (
        <p className="text-muted">Contact email coming soon.</p>
      )}
    </LegalPage>
  )
}
