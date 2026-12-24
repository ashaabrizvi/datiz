import { SiteFooter, SiteHeader } from '@/components/marketing/SiteChrome'
import { BottomNav } from '@/components/nav/BottomNav'
import { TopNav } from '@/components/nav/TopNav'

/** Page frame for puzzle pages. Signed-in visitors keep the app navigation; everyone else sees the site header. */
export function PuzzleShell({ signedIn, children }: { signedIn: boolean; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      {signedIn ? <TopNav isAuth /> : <SiteHeader />}
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16">{children}</main>
      <SiteFooter />
      {/* Room so the fixed phone nav never covers the footer. */}
      {signedIn && <div aria-hidden="true" className="h-20 md:hidden" />}
      {signedIn && <BottomNav />}
    </div>
  )
}
