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
        'w-full min-w-0',
        columns === 'horizontal'
          ? 'grid grid-flow-col auto-cols-[minmax(160px,220px)] gap-3 overflow-x-auto pb-2 sm:auto-cols-[minmax(200px,260px)] sm:gap-4 md:auto-cols-[minmax(240px,1fr)] md:grid-flow-row md:grid-cols-3 lg:grid-cols-4 lg:overflow-visible'
          : 'grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 sm:gap-y-10 md:grid-cols-3 md:gap-x-6 xl:grid-cols-4',
        className,
      )}
    >
      {products.map((product) => (
        <ProductCard key={product.id} product={product} />
      ))}
    </div>
  )
})
