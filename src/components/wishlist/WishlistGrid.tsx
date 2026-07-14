import type { Product } from '@/types'
import { WishlistCard } from './WishlistCard'
import { cn } from '@/utils'

interface WishlistGridProps {
  products: Product[]
  onMoveToCart: (slug: string) => void
  onRemove: (slug: string) => void
  className?: string
}

export function WishlistGrid({ products, onMoveToCart, onRemove, className }: WishlistGridProps) {
  return (
    <div
      className={cn(
        'grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 md:grid-cols-3 xl:grid-cols-4',
        className,
      )}
    >
      {products.map((product) => (
        <WishlistCard
          key={product.slug}
          product={product}
          onMoveToCart={() => onMoveToCart(product.slug)}
          onRemove={() => onRemove(product.slug)}
        />
      ))}
    </div>
  )
}
