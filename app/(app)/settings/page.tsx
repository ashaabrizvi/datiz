import type { Metadata } from 'next'
import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { TopNav } from '@/components/nav/TopNav'
import { Card } from '@/components/ui/Card'
import { PublicNameForm } from '@/components/settings/PublicNameForm'
import { SignOutButton } from '@/components/settings/SignOutButton'
import { DailyEmailSetting } from '@/components/reminder/DailyEmailSetting'
import { getReminder } from '@/lib/reminder/server'
import { ThemeSettings } from '@/components/theme/ThemeSettings'

export const metadata: Metadata = { title: 'Settings' }

export default async function SettingsPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')
  const [{ data: profile }, reminder] = await Promise.all([
    supabase.from('profiles').select('username').eq('id', user.id).maybeSingle(),
    getReminder(user.id),
  ])

  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <main className="mx-auto w-full max-w-[680px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">
        <h1 className="mb-5 font-display text-[30px] font-semibold text-text">Settings</h1>
        {profile && (
          <Card className="mb-4">
            <h2 className="mb-1 text-[17px] font-semibold text-text">Public name</h2>
            <p className="mb-4 text-[14px] text-muted">Other players see this name on the leaderboard. They never see your real name or email.</p>
            <PublicNameForm userId={user.id} username={profile.username} />
          </Card>
        )}
        {reminder && (
          <Card className="mb-4">
            <h2 className="mb-1 text-[17px] font-semibold text-text">Daily email</h2>
            <DailyEmailSetting initial={reminder} />
          </Card>
        )}
        <Card>
          <h2 className="mb-1 text-[17px] font-semibold text-text">Appearance</h2>
          <p className="mb-4 text-[14px] text-muted">Auto matches your phone or computer. Your choice is saved to your account.</p>
          <ThemeSettings />
        </Card>
        <Card className="mt-4">
          <h2 className="mb-1 text-[17px] font-semibold text-text">Account</h2>
          <p className="mb-4 text-[14px] break-words text-muted">Signed in as {user.email}</p>
          <SignOutButton />
        </Card>
      </main>
    </div>
  )
}
