import { createClient } from '@/lib/supabase/server'
import { ThemeSync } from '@/components/theme/ThemeSync'
import { BottomNav } from '@/components/nav/BottomNav'

// Signed-in area: applies the saved theme and adds the phone bottom nav.
export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  const { data: profile } = user
    ? await supabase.from('profiles').select('theme_pref').eq('id', user.id).maybeSingle()
    : { data: null }

  return (
    <>
      <ThemeSync pref={profile?.theme_pref} />
      {children}
      {user && <BottomNav />}
    </>
  )
}
