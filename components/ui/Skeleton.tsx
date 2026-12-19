import { TopNav } from '@/components/nav/TopNav'

/** A static grey block that stands in for content while it loads. */
export function Skeleton({ className = '' }: { className?: string }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />
}

/** Page frame for loading states: the real nav, then placeholders. */
export function LoadingPage({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-bg">
      <TopNav isAuth />
      <main className="mx-auto w-full max-w-[680px] px-4 pt-6 pb-28 sm:px-6 sm:pt-10 md:pb-16" aria-busy="true">
        <p className="sr-only" role="status">{label}</p>
        {children}
      </main>
    </div>
  )
}
