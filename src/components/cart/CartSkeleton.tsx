import { Skeleton } from '@/components/ui/Skeleton'
import { cn } from '@/utils'

interface CartSkeletonProps {
  count?: number
  className?: string
}

export function CartSkeleton({ count = 3, className }: CartSkeletonProps) {
  return (
    <div className={cn('space-y-4', className)}>
      {Array.from({ length: count }).map((_, index) => (
        <div key={index} className="grid gap-4 border border-border p-4 md:grid-cols-[120px_1fr]">
          <Skeleton className="aspect-square w-full md:h-28 md:w-[120px]" />
          <div className="space-y-3">
            <Skeleton className="h-3 w-1/4" />
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-4 w-1/3" />
            <Skeleton className="h-9 w-32" />
          </div>
        </div>
      ))}
    </div>
  )
}
