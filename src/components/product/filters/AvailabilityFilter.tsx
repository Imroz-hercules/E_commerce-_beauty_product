import { cn } from '@/utils'

interface AvailabilityFilterProps {
  inStockOnly: boolean
  onSale: boolean
  newArrival: boolean
  bestSeller: boolean
  onChange: (next: {
    inStockOnly?: boolean
    onSale?: boolean
    newArrival?: boolean
    bestSeller?: boolean
  }) => void
  className?: string
}

export function AvailabilityFilter({
  inStockOnly,
  onSale,
  newArrival,
  bestSeller,
  onChange,
  className,
}: AvailabilityFilterProps) {
  return (
    <fieldset className={cn('space-y-2', className)}>
      <legend className="mb-2 text-sm font-semibold text-text">Availability & offers</legend>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={inStockOnly}
          onChange={(event) => onChange({ inStockOnly: event.target.checked })}
          className="accent-primary"
        />
        In stock only
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={onSale}
          onChange={(event) => onChange({ onSale: event.target.checked })}
          className="accent-primary"
        />
        Discount / on sale
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={newArrival}
          onChange={(event) => onChange({ newArrival: event.target.checked })}
          className="accent-primary"
        />
        New arrival
      </label>
      <label className="flex cursor-pointer items-center gap-2 text-sm text-text-muted">
        <input
          type="checkbox"
          checked={bestSeller}
          onChange={(event) => onChange({ bestSeller: event.target.checked })}
          className="accent-primary"
        />
        Best seller
      </label>
    </fieldset>
  )
}
