import { Link } from 'react-router-dom'
import type { CartTotals } from '@/types'
import { formatPrice, cn } from '@/utils'
import { Button } from '@/components/ui/Button'
import { ROUTES } from '@/constants'

interface CartSummaryProps {
  totals: CartTotals
  className?: string
  showActions?: boolean
}

export function CartSummary({ totals, className, showActions = true }: CartSummaryProps) {
  return (
    <aside className={cn('border border-border bg-surface p-5', className)} aria-label="Order summary">
      <h2 className="font-display text-xl font-semibold text-text">Order summary</h2>

      <dl className="mt-5 space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Total MRP ({totals.itemCount} items)</dt>
          <dd className="font-medium text-text">{formatPrice(totals.totalMrp)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Discount</dt>
          <dd className="font-medium text-success">-{formatPrice(totals.discount)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">GST</dt>
          <dd className="font-medium text-text">{formatPrice(totals.gst)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Shipping</dt>
          <dd className="font-medium text-text">
            {totals.shipping === 0 ? 'Free' : formatPrice(totals.shipping)}
          </dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="text-text-muted">Coupon</dt>
          <dd className="font-medium text-success">
            {totals.couponDiscount > 0 ? `-${formatPrice(totals.couponDiscount)}` : '—'}
          </dd>
        </div>
        <div className="flex justify-between gap-4 border-t border-border pt-3 text-base">
          <dt className="font-semibold text-text">Grand total</dt>
          <dd className="font-semibold text-text">{formatPrice(totals.grandTotal)}</dd>
        </div>
      </dl>

      {showActions ? (
        <div className="mt-6 space-y-3">
          <Link to={ROUTES.CHECKOUT} className="block hover-scale">
            <Button type="button" fullWidth size="lg">
              Proceed to checkout
            </Button>
          </Link>
          <Link to={ROUTES.PRODUCTS} className="block">
            <Button type="button" variant="outline" fullWidth>
              Continue shopping
            </Button>
          </Link>
        </div>
      ) : null}
    </aside>
  )
}
