import { cn } from '@/utils'

interface RatingFilterProps {
  value: number
  onChange: (value: number) => void
  className?: string
}

const ratings = [4, 3, 2, 1]

export function RatingFilter({ value, onChange, className }: RatingFilterProps) {
  return (
    <fieldset className={cn('space-y-2', className)}>
      <legend className="mb-2 text-sm font-semibold text-text">Rating</legend>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
        <input
          type="radio"
          name="rating"
          checked={value === 0}
          onChange={() => onChange(0)}
          className="accent-primary"
        />
        All ratings
      </label>
      {ratings.map((rating) => (
        <label key={rating} className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
          <input
            type="radio"
            name="rating"
            checked={value === rating}
            onChange={() => onChange(rating)}
            className="accent-primary"
          />
          {rating}+ stars
        </label>
      ))}
    </fieldset>
  )
}
