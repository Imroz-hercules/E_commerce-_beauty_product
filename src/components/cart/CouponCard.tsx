import type { Coupon } from '@/types'
import { cn } from '@/utils'

interface CouponCardProps {
  coupon: Coupon
  onSelect?: (code: string) => void
  className?: string
}

export function CouponCard({ coupon, onSelect, className }: CouponCardProps) {
  return (
    <button
      type="button"
      onClick={() => onSelect?.(coupon.code)}
      className={cn(
        'w-full border border-dashed border-border bg-surface p-3 text-left transition-colors hover:border-primary',
        className,
      )}
    >
      <p className="font-display text-sm font-semibold text-primary">{coupon.code}</p>
      <p className="mt-1 text-xs text-text-muted">{coupon.description}</p>
      {coupon.minOrder ? (
        <p className="mt-1 text-xs text-text-muted">Min order ${coupon.minOrder}</p>
      ) : null}
    </button>
  )
}
