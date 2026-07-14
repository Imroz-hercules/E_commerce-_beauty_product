import type { Product } from '@/types'
import { CartItem } from './CartItem'

interface CartListProps {
  items: Array<{ product: Product; quantity: number }>
  estimatedDelivery?: string
  onQuantityChange: (slug: string, quantity: number) => void
  onRemove: (slug: string) => void
  onSaveForLater: (slug: string) => void
}

export function CartList({
  items,
  estimatedDelivery,
  onQuantityChange,
  onRemove,
  onSaveForLater,
}: CartListProps) {
  return (
    <div className="space-y-4">
      {items.map(({ product, quantity }) => (
        <CartItem
          key={product.slug}
          product={product}
          quantity={quantity}
          estimatedDelivery={estimatedDelivery}
          onQuantityChange={(next) => onQuantityChange(product.slug, next)}
          onRemove={() => onRemove(product.slug)}
          onSaveForLater={() => onSaveForLater(product.slug)}
        />
      ))}
    </div>
  )
}
