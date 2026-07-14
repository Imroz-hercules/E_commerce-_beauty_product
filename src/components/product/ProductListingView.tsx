import { useState } from 'react'
import { SlidersHorizontal, X } from 'lucide-react'
import type { ReactNode } from 'react'
import {
  FilterSidebar,
  ProductGrid,
  SortDropdown,
  SearchBar,
  EmptyProductState,
} from '@/components/product'
import { Pagination } from '@/components/ui/Pagination'
import { Button } from '@/components/ui/Button'
import { useProductCatalog } from '@/hooks'
import { DEFAULT_FILTER_STATE } from '@/utils/product'

interface ProductListingViewProps {
  lockedCategory?: string
  lockedBrand?: string
  initialQuery?: string
  header?: ReactNode
}

export function ProductListingView({
  lockedCategory,
  lockedBrand,
  initialQuery,
  header,
}: ProductListingViewProps) {
  const catalog = useProductCatalog({ lockedCategory, lockedBrand, initialQuery })
  const [ready] = useState(true)

  if (!ready) return null

  return (
    <div className="space-y-6">
      {header}

      <SearchBar
        value={catalog.filters.query}
        onSearch={(query) => catalog.updateFilters({ ...catalog.filters, query })}
      />

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-sm text-text-muted">
          Showing <span className="font-medium text-text">{catalog.pageItems.length}</span> of{' '}
          <span className="font-medium text-text">{catalog.total}</span> products
        </p>
        <div className="flex flex-wrap items-center gap-3">
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="lg:hidden"
            leftIcon={<SlidersHorizontal className="h-4 w-4" />}
            onClick={() => catalog.setFiltersOpen(true)}
          >
            Filters
          </Button>
          <SortDropdown value={catalog.sort} onChange={catalog.updateSort} />
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="hidden lg:block">
          <FilterSidebar
            filters={catalog.filters}
            onChange={catalog.updateFilters}
            onReset={catalog.resetFilters}
            categoryOptions={catalog.categoryOptions}
            brandOptions={catalog.brandOptions}
            priceBounds={{
              min: catalog.priceBounds.min,
              max: catalog.priceBounds.max,
            }}
          />
        </div>

        <div>
          {catalog.pageItems.length === 0 ? (
            <EmptyProductState />
          ) : (
            <>
              <ProductGrid products={catalog.pageItems} />
              <Pagination
                page={catalog.page}
                totalPages={catalog.totalPages}
                onPageChange={catalog.updatePage}
                className="mt-10"
              />
            </>
          )}
        </div>
      </div>

      {catalog.filtersOpen ? (
        <div className="fixed inset-0 z-[var(--z-modal)] lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-secondary/50"
            aria-label="Close filters"
            onClick={() => catalog.setFiltersOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(100%,340px)] overflow-y-auto bg-surface p-4 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Filters</h2>
              <Button
                type="button"
                variant="ghost"
                size="sm"
                aria-label="Close filters"
                onClick={() => catalog.setFiltersOpen(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <FilterSidebar
              filters={catalog.filters}
              onChange={(next) => {
                catalog.updateFilters(next)
              }}
              onReset={() => {
                catalog.resetFilters()
                catalog.setFiltersOpen(false)
              }}
              categoryOptions={catalog.categoryOptions}
              brandOptions={catalog.brandOptions}
              priceBounds={{
                min: catalog.priceBounds.min || DEFAULT_FILTER_STATE.minPrice,
                max: catalog.priceBounds.max || DEFAULT_FILTER_STATE.maxPrice,
              }}
            />
          </div>
        </div>
      ) : null}
    </div>
  )
}
