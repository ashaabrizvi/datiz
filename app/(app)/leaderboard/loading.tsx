import { LoadingPage, Skeleton } from '@/components/ui/Skeleton'

export default function Loading() {
  return (
    <LoadingPage label="Loading">
      <Skeleton className="mb-3 h-4 w-32" />
      <Skeleton className="mb-6 h-9 w-2/3" />
      <div className="mb-4 grid grid-cols-2 gap-3 md:grid-cols-4">
        {[0, 1, 2, 3].map(i => <Skeleton key={i} className="h-[88px] rounded-card" />)}
      </div>
      <Skeleton className="mb-4 h-32 w-full rounded-card" />
      <Skeleton className="h-48 w-full rounded-card" />
    </LoadingPage>
  )
}
