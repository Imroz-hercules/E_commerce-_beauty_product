import { formatPrice, cn } from '@/utils'

interface ProductPriceProps {
  price: number
  mrp?: number
  discount?: number
  className?: string
  size?: 'sm' | 'md' | 'lg'
}

export function ProductPrice({ price, mrp, discount, className, size = 'md' }: ProductPriceProps) {
  const textSize = size === 'lg' ? 'text-2xl' : size === 'sm' ? 'text-sm' : 'text-base'

  return (
    <div className={cn('flex flex-wrap items-baseline gap-2', className)}>
      <span className={cn('font-semibold text-text', textSize)}>{formatPrice(price)}</span>
      {mrp != null && mrp > price ? (
        <span className="text-sm text-text-muted line-through">{formatPrice(mrp)}</span>
      ) : null}
      {discount != null && discount > 0 ? (
        <span className="text-sm font-medium text-success">{discount}% OFF</span>
      ) : null}
    </div>
  )
}
