import type { Review } from '@/types'
import { ReviewCard } from './ReviewCard'
import { Button } from '@/components/ui/Button'

interface ReviewListProps {
  reviews: Review[]
}

export function ReviewList({ reviews }: ReviewListProps) {
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="font-display text-xl font-semibold text-text">Customer reviews</h3>
        <Button type="button" variant="outline" size="sm">
          Write a review
        </Button>
      </div>
      {reviews.length === 0 ? (
        <p className="text-sm text-text-muted">No reviews yet for this product.</p>
      ) : (
        <div className="space-y-3">
          {reviews.map((review) => (
            <ReviewCard key={review.id} review={review} />
          ))}
        </div>
      )}
    </div>
  )
}
