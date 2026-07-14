import type { ProductSortOption } from '@/types'
import { cn } from '@/utils'

interface SortDropdownProps {
  value: ProductSortOption
  onChange: (value: ProductSortOption) => void
  className?: string
}

const options: { label: string; value: ProductSortOption }[] = [
  { label: 'Newest', value: 'newest' },
  { label: 'Price: Low to High', value: 'price-asc' },
  { label: 'Price: High to Low', value: 'price-desc' },
  { label: 'Best Selling', value: 'best-selling' },
  { label: 'Highest Rated', value: 'rating' },
  { label: 'Newest First', value: 'newest-first' },
]

export function SortDropdown({ value, onChange, className }: SortDropdownProps) {
  return (
    <label className={cn('flex items-center gap-2 text-sm text-text-muted', className)}>
      <span className="shrink-0">Sort by</span>
      <select
        value={value}
        onChange={(event) => onChange(event.target.value as ProductSortOption)}
        className="h-10 rounded-md border border-border bg-surface px-3 text-sm text-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        aria-label="Sort products"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  )
}
