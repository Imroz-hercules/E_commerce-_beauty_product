import { ProductBadge } from './ProductBadge'

interface OfferBadgeProps {
  discount: number
  className?: string
}

export function OfferBadge({ discount, className }: OfferBadgeProps) {
  if (discount <= 0) return null
  return (
    <ProductBadge variant="primary" className={className}>
      -{discount}%
    </ProductBadge>
  )
}
