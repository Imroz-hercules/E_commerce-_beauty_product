import { cn } from '@/utils'

interface StockIndicatorProps {
  stock: number
  className?: string
}

export function StockIndicator({ stock, className }: StockIndicatorProps) {
  const inStock = stock > 0
  return (
    <p
      className={cn(
        'text-sm font-medium',
        inStock ? 'text-success' : 'text-danger',
        className,
      )}
    >
      {inStock ? (stock <= 5 ? `Only ${stock} left` : 'In stock') : 'Out of stock'}
    </p>
  )
}
