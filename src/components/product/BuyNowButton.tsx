import { Button } from '@/components/ui/Button'
import { cn } from '@/utils'

interface BuyNowButtonProps {
  disabled?: boolean
  fullWidth?: boolean
  className?: string
}

export function BuyNowButton({ disabled, fullWidth, className }: BuyNowButtonProps) {
  return (
    <Button
      type="button"
      variant="secondary"
      disabled={disabled}
      fullWidth={fullWidth}
      className={cn(!disabled && 'hover-scale', className)}
    >
      Buy now
    </Button>
  )
}
