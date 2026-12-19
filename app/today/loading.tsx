import { SiteHeader } from '@/components/marketing/SiteChrome'
import { Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <div className="min-h-screen bg-bg">
      <SiteHeader />
      <main className="mx-auto w-full max-w-[720px] px-4 pt-6 pb-24 sm:px-6 sm:pt-10" aria-busy="true">
        <p className="sr-only" role="status">Loading today&apos;s puzzle</p>
        <div className="space-y-4 rounded-card border border-border bg-card p-5 sm:p-6">
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
          <Skeleton className="h-36 w-full" />
          <div className="grid gap-2">
            {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
          </div>
        </div>
      </main>
    </div>
  )
}
