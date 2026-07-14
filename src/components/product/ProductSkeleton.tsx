import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils'

interface ProductSkeletonProps {
  count?: number
  className?: string
}

export function ProductSkeleton({ count = 8, className }: ProductSkeletonProps) {
  return (
    <div className={cn('grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="space-y-3">
          <Skeleton className="aspect-[3/4] w-full" />
          <Skeleton className="h-3 w-1/3" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-1/2" />
        </div>
      ))}
    </div>
  )
}
