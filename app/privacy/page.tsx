import type { Metadata } from 'next'
import { LegalPage } from '@/components/marketing/SiteChrome'

export const metadata: Metadata = {
  title: 'Privacy policy',
  alternates: { canonical: '/privacy' },
}

const H = ({ children }: { children: React.ReactNode }) => (
  <h2 className="pt-4 font-display text-[22px] font-semibold text-text">{children}</h2>
)

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy" updated="23 December 2026">
      <p>We collect only what we need to run Datiz. We do not sell your data and we do not use advertising cookies.</p>

      <H>What we collect</H>
      <ul className="list-disc space-y-2 pl-5">
        <li>Your email, if you join early access or create an account, and your name and picture if you sign in with Google.</li>
        <li>
          Your answers, streak and XP, if you have an account. Other signed-in players can see your public name, level, weekly XP,
          correct answers and streak on the leaderboard. They cannot see your real name or email.
        </li>
        <li>
          Anonymous page events, such as &quot;a puzzle was solved&quot;, linked to a random id that is deleted when you
          close the tab.
        </li>
        <li>
          If you play without an account, your answers stay in your browser. A small cookie remembers your time zone so
          you get the right puzzle for your day.
        </li>
      </ul>

      <H>Who helps us run it</H>
      <p>
        Supabase stores the data and handles sign in. Cloudflare hosts the site. Google is used only if you sign in with Google. When you ask for an AI explanation,
        Anthropic receives the puzzle and the answers, never your email or name.
      </p>

      <H>Your choices</H>
      <p>
        You can leave the email list or ask us to see, fix or delete your data at any time, through the contact page.
        We delete it within 30 days of your request.
      </p>
    </LegalPage>
  )
}
