import { ShoppingBag } from 'lucide-react'
import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface MoveToCartButtonProps {
  onClick: () => void
  disabled?: boolean
  className?: string
  fullWidth?: boolean
}

export function MoveToCartButton({
  onClick,
  disabled,
  className,
  fullWidth,
}: MoveToCartButtonProps) {
  return (
    <Button
      type="button"
      size="sm"
      disabled={disabled}
      fullWidth={fullWidth}
      className={cn(!disabled && 'hover-scale', className)}
      leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
      onClick={onClick}
    >
      Move to cart
    </Button>
  )
}
