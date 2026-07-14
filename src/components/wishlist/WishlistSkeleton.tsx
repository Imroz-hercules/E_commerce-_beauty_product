import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils'

interface WishlistSkeletonProps {
  count?: number
  className?: string
}

export function WishlistSkeleton({ count = 4, className }: WishlistSkeletonProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
        className,
      )}
    >
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-3 border border-border p-0">
          <Skeleton className="aspect-[3/4] w-full" />
          <div className="space-y-2 p-4">
            <Skeleton className="h-3 w-1/3" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
            <Skeleton className="h-9 w-full" />
          </div>
        </div>
      ))}
    </div>
  )
}
