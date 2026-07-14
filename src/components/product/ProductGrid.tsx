import { memo } from 'react'
import type { Product } from '@/types'
import { ProductCard } from './ProductCard'
import { cn } from '@/utils'

interface ProductGridProps {
  products: Product[]
  className?: string
  columns?: 'default' | 'horizontal'
}

export const ProductGrid = memo(function ProductGrid({
  products,
  className,
  columns = 'default',
}: ProductGridProps) {
  return (
    <div
      className={cn(
        columns === 'horizontal'
          ? 'grid grid-flow-col auto-cols-[minmax(220px,280px)] gap-4 overflow-x-auto pb-2 md:auto-cols-[minmax(240px,1fr)] md:grid-flow-row md:grid-cols-3 lg:grid-cols-4 lg:overflow-visible'
          : 'grid grid-cols-1 gap-6 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
})
