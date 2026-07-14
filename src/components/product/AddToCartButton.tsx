import { ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { useCartStore } from '@/store'
import type { CartLine } from '@/types'
import { cn } from '@/utils'

interface AddToCartButtonProps {
  productSlug?: string
  productId?: string
  productMeta?: Partial<CartLine>
  quantity?: number
  disabled?: boolean
  fullWidth?: boolean
  size?: 'sm' | 'md' | 'lg'
  className?: string
  onClick?: () => void
}

export function AddToCartButton({
  productSlug,
  productId,
  productMeta,
  quantity = 1,
  disabled,
  fullWidth,
  size = 'md',
  className,
  onClick,
}: AddToCartButtonProps) {
  const addItem = useCartStore((state) => state.addItem)

  const handleClick = () => {
    if (onClick) {
      onClick()
      return
    }
    if (productSlug) {
      void addItem(productSlug, quantity, { productId, ...productMeta })
    }
  }

  return (
    <Button
      type="button"
      disabled={disabled}
      fullWidth={fullWidth}
      size={size}
      className={cn(!disabled && 'hover-scale', className)}
      leftIcon={<ShoppingBag className="h-4 w-4" />}
      onClick={handleClick}
    >
      Add to cart
    </Button>
  )
}
