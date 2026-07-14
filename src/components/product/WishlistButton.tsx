import { Heart } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'
import { useWishlistStore } from '@/store'

interface WishlistButtonProps {
  productName?: string
  productSlug?: string
  productId?: string
  variant?: 'icon' | 'button'
  className?: string
  onClick?: () => void
}

export function WishlistButton({
  productName,
  productSlug,
  productId,
  variant = 'icon',
  className,
  onClick,
}: WishlistButtonProps) {
  const toggleItem = useWishlistStore((state) => state.toggleItem)
  const hasItem = useWishlistStore((state) =>
    productSlug ? state.items.some((item) => item.slug === productSlug) : false,
  )

  const handleClick = () => {
    if (onClick) {
      onClick()
      return
    }
    if (productSlug) void toggleItem(productSlug, { productId })
  }

  if (variant === 'button') {
    return (
      <Button
        type="button"
        variant="outline"
        className={cn('hover-scale', className)}
        leftIcon={<Heart className={cn('h-4 w-4', hasItem && 'fill-primary text-primary')} />}
        onClick={handleClick}
      >
        {hasItem ? 'Saved' : 'Add to wishlist'}
      </Button>
    )
  }

  return (
    <button
      type="button"
      aria-label={
        productName
          ? hasItem
            ? `Remove ${productName} from wishlist`
            : `Add ${productName} to wishlist`
          : 'Toggle wishlist'
      }
      aria-pressed={hasItem}
      className={cn(
        'rounded-full bg-surface/95 p-2 text-text-muted shadow-sm transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary',
        hasItem && 'text-primary',
        className,
      )}
      onClick={handleClick}
    >
      <Heart className={cn('h-4 w-4', hasItem && 'fill-current')} />
    </button>
  )
}
