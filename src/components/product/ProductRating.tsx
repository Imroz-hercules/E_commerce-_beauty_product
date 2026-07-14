import { Star } from 'lucide-react'
import { cn } from '@/utils'

interface ProductRatingProps {
  rating: number
  reviewCount?: number
  className?: string
  size?: 'sm' | 'md'
}

export function ProductRating({ rating, reviewCount, className, size = 'sm' }: ProductRatingProps) {
  const iconSize = size === 'md' ? 'h-4 w-4' : 'h-3.5 w-3.5'

  return (
    <div className={cn('flex items-center gap-1 text-warning', className)}>
      <Star className={cn(iconSize, 'fill-current')} aria-hidden />
      <span className="font-medium text-text">{rating.toFixed(1)}</span>
      {reviewCount != null ? (
        <span className="text-text-muted">({reviewCount} reviews)</span>
      ) : null}
    </div>
  )
}
