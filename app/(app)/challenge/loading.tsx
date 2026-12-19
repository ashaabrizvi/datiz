import { LoadingPage, Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <LoadingPage label="Loading today's challenge">
      <Skeleton className="mb-4 h-9 w-2/3" />
      <div className="mb-5 flex items-center justify-between">
        <Skeleton className="h-5 w-40" />
        <Skeleton className="h-5 w-44" />
      </div>
      <div className="rounded-card border border-border bg-card p-5 sm:p-6">
        <div className="mb-3 flex gap-2">
          <Skeleton className="h-6 w-14" />
          <Skeleton className="h-6 w-16" />
        </div>
        <Skeleton className="mb-3 h-7 w-4/5" />
        <Skeleton className="mb-2 h-4 w-full" />
        <Skeleton className="mb-5 h-4 w-3/4" />
        <Skeleton className="mb-5 h-28 w-full" />
        <div className="flex flex-col gap-2">
          {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-12 w-full" />)}
        </div>
      </div>
    </LoadingPage>
  )
}
