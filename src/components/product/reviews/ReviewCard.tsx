import { BadgeCheck } from 'lucide-react'
import type { Review } from '@/types'
import { ProductRating } from '../ProductRating'
import { formatDate } from '@/utils'
import { cn } from '@/utils'

interface ReviewCardProps {
  review: Review
  className?: string
}

export function ReviewCard({ review, className }: ReviewCardProps) {
  return (
    <article className={cn('border border-border bg-surface p-5', className)}>
      <div className="flex items-start gap-3">
        <img
          src={review.photo}
          alt={review.name}
          className="h-11 w-11 rounded-full object-cover"
          loading="lazy"
        />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="font-medium text-text">{review.name}</h3>
            {review.verified ? (
              <span className="inline-flex items-center gap-1 text-xs font-medium text-success">
                <BadgeCheck className="h-3.5 w-3.5" />
                Verified purchase
              </span>
            ) : null}
          </div>
          <ProductRating rating={review.rating} className="mt-1" />
          <p className="mt-1 text-xs text-text-muted">{formatDate(review.date)}</p>
        </div>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-text-muted">{review.review}</p>
      {review.images && review.images.length > 0 ? (
        <div className="mt-3 flex gap-2">
          {review.images.map((image) => (
            <img key={image} src={image} alt="" className="h-16 w-16 object-cover" />
          ))}
        </div>
      ) : (
        <p className="mt-3 text-xs text-text-muted">Review images placeholder</p>
      )}
    </article>
  )
}
