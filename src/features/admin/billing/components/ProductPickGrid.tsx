import { Button } from '@/components/ui/Button'
import { formatCurrency } from '@/features/admin/shared'
import type { ProductSearchHit } from '../types/billing'

interface ProductPickGridProps {
  products: ProductSearchHit[]
  onAdd: (product: ProductSearchHit) => void
  disabled?: boolean
  isLoading?: boolean
  hasSearched?: boolean
  query?: string
}

export function ProductPickGrid({
  products,
  onAdd,
  disabled,
  isLoading,
  hasSearched,
  query,
}: ProductPickGridProps) {
  if (isLoading && products.length === 0) {
    return <div className="py-8 text-center text-sm text-text-muted">Searching products…</div>
  }

  if (products.length === 0) {
    const trimmed = query?.trim()
    return (
      <div className="py-8 text-center text-sm text-text-muted">
        {hasSearched && trimmed
          ? `No products match “${trimmed}”. Try another name, SKU, or barcode.`
          : 'No active products available. Add products in Catalog, then search here.'}
      </div>
    )
  }

  return (
    <div className="grid min-w-0 grid-cols-1 gap-3 sm:grid-cols-2">
      {products.map((product) => (
        <div
          key={product.id}
          className="flex min-w-0 items-center gap-2 rounded-lg border border-border bg-surface p-3 sm:gap-3"
        >
          <div className="min-w-0 flex-1 overflow-hidden">
            <p className="truncate text-sm font-medium text-text">{product.name}</p>
            {product.sku ? <p className="truncate text-xs text-text-muted">SKU: {product.sku}</p> : null}
            <p className="mt-1 text-sm font-semibold text-primary">{formatCurrency(product.price)}</p>
            <p className="text-xs text-text-muted">Stock: {product.stock}</p>
          </div>
          <Button
            type="button"
            size="sm"
            onClick={() => onAdd(product)}
            disabled={disabled || product.stock <= 0}
            className="h-9 shrink-0 px-3 tracking-normal"
          >
            Add
          </Button>
        </div>
      ))}
    </div>
  )
}
