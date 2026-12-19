import type { Metadata } from 'next'
import { LegalPage } from '@/components/marketing/SiteChrome'
import { CONTACT_EMAIL_OR_NULL as EMAIL } from '@/lib/contact'

export const metadata: Metadata = {
  title: 'Privacy policy',
  alternates: { canonical: '/privacy' },
}

const H = ({ children }: { children: React.ReactNode }) => (
  <h2 className="pt-4 font-display text-[22px] font-semibold text-text">{children}</h2>
)

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="16 December 2026">
      <p>
        Datiz is a daily practice app for people who work with data. This page explains what we collect, why, and what
        you can ask us to do with it. We keep it short and we do not sell your data.
      </p>

      <H>What we collect</H>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Your email address</strong>, if you join the early access list or create an account.</li>
        <li><strong>Account details</strong>, if you sign up: a username, and your name and profile picture if you sign in with Google.</li>
        <li><strong>Practice data</strong>: which challenges you attempt, your answers, time taken, streak and XP.</li>
        <li>
          <strong>Anonymous usage events</strong>, such as &quot;the landing page was viewed&quot; or &quot;the first
          challenge was solved&quot;. These use a random id kept in your browser tab that is deleted when you close it.
          We do not use advertising or tracking cookies and we do not store your IP address in our database.
        </li>
        <li>
          <strong>Daily puzzle</strong>: if you play without an account, your answers and streak stay in your
          browser&apos;s local storage and never reach us. A small cookie remembers your time zone so you get the
          right puzzle for your day.
        </li>
      </ul>

      <H>Why we use it</H>
      <ul className="list-disc space-y-2 pl-5">
        <li>To email you about early access and launch, which you agree to when you join the list.</li>
        <li>To run your account and save your progress.</li>
        <li>To understand which parts of Datiz help people learn, so we can improve it.</li>
        <li>To keep the service safe, for example by blocking automated spam.</li>
      </ul>

      <H>Who processes it for us</H>
      <p>We use a small number of service providers to run Datiz:</p>
      <ul className="list-disc space-y-2 pl-5">
        <li><strong>Supabase</strong> for the database and sign in.</li>
        <li><strong>Cloudflare</strong> for hosting the website, and later our domain name and email forwarding.</li>
        <li><strong>Resend</strong> for sending emails.</li>
        <li><strong>Google</strong>, only if you choose to sign in with Google.</li>
        <li>
          <strong>Anthropic</strong>, only when you ask for an AI explanation of a wrong answer. We send the question and
          the answers involved, not your email or name.
        </li>
      </ul>
      <p>These providers may store data outside India. They process it only to provide their service to us.</p>

      <H>How long we keep it</H>
      <p>
        We keep your email on the early access list until launch or until you unsubscribe. We keep account and practice
        data while your account is open, and delete it within 30 days of you asking us to delete your account. Anonymous
        usage events are kept for up to 24 months.
      </p>

      <H>Your choices and rights</H>
      <p>
        You can unsubscribe from emails at any time by replying &quot;unsubscribe&quot; or writing to us. You can ask to
        see, correct or delete the personal data we hold about you.{' '}
        {EMAIL ? (
          <>Email <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a> and we will reply within 30 days.</>
        ) : (
          <>We will reply within 30 days. The contact address for these requests goes live with the Datiz domain.</>
        )}
        These rights apply wherever you live, including under India&apos;s Digital Personal Data Protection Act and the
        EU and UK GDPR.
      </p>

      <H>Children</H>
      <p>Datiz is not meant for children under 13. If you think a child has signed up, contact us and we will delete the account.</p>

      <H>Changes</H>
      <p>If we change this policy in a way that matters, we will update the date above and tell subscribers by email.</p>

      {EMAIL && (
        <>
          <H>Contact</H>
          <p>
            Questions about privacy: <a className="underline" href={`mailto:${EMAIL}`}>{EMAIL}</a>.
          </p>
        </>
      )}
    </LegalPage>
  )
}
