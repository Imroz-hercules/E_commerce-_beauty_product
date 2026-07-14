import type { ProductFilterState } from '@/types'
import { CategoryFilter } from './CategoryFilter'
import { BrandFilter } from './BrandFilter'
import { PriceFilter } from './PriceFilter'
import { RatingFilter } from './RatingFilter'
import { AvailabilityFilter } from './AvailabilityFilter'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface FilterSidebarProps {
  filters: ProductFilterState
  onChange: (filters: ProductFilterState) => void
  onReset: () => void
  categoryOptions: { label: string; value: string }[]
  brandOptions: { label: string; value: string }[]
  priceBounds: { min: number; max: number }
  className?: string
}

export function FilterSidebar({
  filters,
  onChange,
  onReset,
  categoryOptions,
  brandOptions,
  priceBounds,
  className,
}: FilterSidebarProps) {
  return (
    <aside className={cn('space-y-6 border border-border bg-surface p-5', className)} aria-label="Product filters">
      <div className="flex items-center justify-between gap-2">
        <h2 className="font-display text-lg font-semibold text-text">Filters</h2>
        <Button type="button" variant="ghost" size="sm" onClick={onReset}>
          Reset
        </Button>
      </div>

      <CategoryFilter
        options={categoryOptions}
        selected={filters.categories}
        onChange={(categories) => onChange({ ...filters, categories })}
      />
      <BrandFilter
        options={brandOptions}
        selected={filters.brands}
        onChange={(brands) => onChange({ ...filters, brands })}
      />
      <PriceFilter
        min={priceBounds.min}
        max={priceBounds.max}
        valueMin={filters.minPrice}
        valueMax={filters.maxPrice}
        onChange={(minPrice, maxPrice) => onChange({ ...filters, minPrice, maxPrice })}
      />
      <RatingFilter
        value={filters.minRating}
        onChange={(minRating) => onChange({ ...filters, minRating })}
      />
      <AvailabilityFilter
        inStockOnly={filters.inStockOnly}
        onSale={filters.onSale}
        newArrival={filters.newArrival}
        bestSeller={filters.bestSeller}
        onChange={(partial) => onChange({ ...filters, ...partial })}
      />
    </aside>
  )
}
