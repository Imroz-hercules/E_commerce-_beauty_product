import { useMemo, useState } from 'react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import {
  CartList,
  CartSummary,
  CouponInput,
  ShippingEstimator,
  EmptyCart,
  MoveToCartButton,
  RemoveButton,
} from '@/components/cart'
import { CompactProductCard } from '@/components/product'
import { ROUTES } from '@/constants'
import { useCartStore } from '@/store'
import { calculateCartTotals, resolveCartProducts } from '@/utils'
import type { ShippingOption } from '@/types'

const SHIPPING_OPTIONS: ShippingOption[] = [
  { id: 'standard', label: 'Standard', eta: '3–5 business days', charge: 49, freeThreshold: 999 },
  { id: 'express', label: 'Express', eta: '1–2 business days', charge: 99 },
]

export function CartPage() {
  const items = useCartStore((state) => state.items)
  const savedForLater = useCartStore((state) => state.savedForLater)
  const updateQuantity = useCartStore((state) => state.updateQuantity)
  const removeItem = useCartStore((state) => state.removeItem)
  const saveForLater = useCartStore((state) => state.saveForLater)
  const moveSavedToCart = useCartStore((state) => state.moveSavedToCart)
  const removeSaved = useCartStore((state) => state.removeSaved)
  const couponCode = useCartStore((state) => state.couponCode)
  const setCouponCode = useCartStore((state) => state.setCouponCode)
  const applyCoupon = useCartStore((state) => state.applyCoupon)
  const clearCoupon = useCartStore((state) => state.clearCoupon)
  const appliedCoupon = useCartStore((state) => state.appliedCoupon)
  const couponError = useCartStore((state) => state.couponError)
  const couponSuccess = useCartStore((state) => state.couponSuccess)

  const [shippingId, setShippingId] = useState(SHIPPING_OPTIONS[0]!.id)

  const shippingOption =
    SHIPPING_OPTIONS.find((option) => option.id === shippingId) ?? SHIPPING_OPTIONS[0]!

  const cartItems = useMemo(() => resolveCartProducts(items), [items])
  const savedItems = useMemo(() => resolveCartProducts(savedForLater), [savedForLater])

  const totals = useMemo(
    () =>
      calculateCartTotals(items, [], {
        shippingOption,
        freeShippingThreshold: 999,
        coupon: appliedCoupon,
      }),
    [items, shippingOption, appliedCoupon],
  )

  return (
    <div>
      <PageContainer>
        <PageHeader
          title="Shopping cart"
          description="Review your bag, apply offers, and continue to checkout."
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Cart' },
          ]}
        />

        {cartItems.length === 0 ? (
          <EmptyCart />
        ) : (
          <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_340px]">
            <div className="space-y-8">
              <CartList
                items={cartItems.map(({ line, product }) => ({
                  product,
                  quantity: line.quantity,
                }))}
                estimatedDelivery={shippingOption.eta}
                onQuantityChange={(slug, qty) => void updateQuantity(slug, qty)}
                onRemove={(slug) => void removeItem(slug)}
                onSaveForLater={saveForLater}
              />

              {savedItems.length > 0 ? (
                <section aria-labelledby="saved-heading">
                  <h2 id="saved-heading" className="mb-4 font-display text-xl font-semibold text-text">
                    Saved for later ({savedItems.length})
                  </h2>
                  <div className="space-y-3">
                    {savedItems.map(({ line, product }) => (
                      <div
                        key={product.slug}
                        className="flex flex-col gap-3 border border-border bg-surface p-4 sm:flex-row sm:items-center sm:justify-between"
                      >
                        <CompactProductCard product={product} />
                        <div className="flex flex-wrap gap-2">
                          <MoveToCartButton onClick={() => void moveSavedToCart(product.slug)} />
                          <RemoveButton onClick={() => removeSaved(product.slug)} />
                          <p className="w-full text-xs text-text-muted sm:w-auto">
                            Qty saved: {line.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              ) : null}
            </div>

            <div className="space-y-4 lg:sticky lg:top-24 lg:self-start">
              <CouponInput
                value={couponCode}
                onChange={setCouponCode}
                onApply={() => void applyCoupon()}
                onClear={clearCoupon}
                error={couponError}
                success={couponSuccess}
                appliedCode={appliedCoupon?.code ?? null}
              />
              <ShippingEstimator
                options={SHIPPING_OPTIONS}
                selectedId={shippingId}
                onSelect={setShippingId}
                freeShippingThreshold={999}
                banner="Free shipping on orders over ₹999"
                currentSubtotal={Math.max(0, totals.subtotal - totals.couponDiscount)}
              />
              <CartSummary totals={totals} />
            </div>
          </div>
        )}
      </PageContainer>
    </div>
  )
}
