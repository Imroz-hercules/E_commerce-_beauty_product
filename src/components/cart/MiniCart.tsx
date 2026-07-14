import { Link } from 'react-router-dom'
import { useEffect } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { X } from 'lucide-react'
import { useCartStore } from '@/store'
import { ROUTES, productDetailsPath } from '@/constants'
import { Button } from '@/components/ui/Button'
import { formatPrice, getProductImage, calculateCartTotals, resolveCartProducts } from '@/utils'

const DEFAULT_SHIPPING = {
  id: 'standard',
  label: 'Standard',
  eta: '3–5 days',
  charge: 49,
}

export function MiniCart() {
  const isOpen = useCartStore((state) => state.isMiniCartOpen)
  const closeMiniCart = useCartStore((state) => state.closeMiniCart)
  const items = useCartStore((state) => state.items)
  const removeItem = useCartStore((state) => state.removeItem)
  const appliedCoupon = useCartStore((state) => state.appliedCoupon)

  useEffect(() => {
    if (!isOpen) return
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => {
      document.body.style.overflow = previous
    }
  }, [isOpen])

  const resolved = resolveCartProducts(items).slice(0, 4)
  const totals = calculateCartTotals(items, [], {
    shippingOption: DEFAULT_SHIPPING,
    freeShippingThreshold: 50,
    coupon: appliedCoupon,
  })

  return (
    <AnimatePresence>
      {isOpen ? (
        <>
          <motion.button
            type="button"
            aria-label="Close mini cart"
            className="fixed inset-0 z-[var(--z-modal)] bg-secondary/40"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeMiniCart}
          />
          <motion.aside
            role="dialog"
            aria-modal="true"
            aria-label="Mini cart"
            className="fixed inset-y-0 right-0 z-[var(--z-modal)] flex w-full max-w-md flex-col bg-surface shadow-xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'tween', duration: 0.28 }}
          >
            <div className="flex items-center justify-between border-b border-border px-4 py-4">
              <h2 className="font-display text-lg font-semibold text-text">
                Your bag ({totals.itemCount})
              </h2>
              <button
                type="button"
                aria-label="Close"
                className="rounded-md p-2 text-text-muted hover:bg-gray-100"
                onClick={closeMiniCart}
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              {resolved.length === 0 ? (
                <p className="text-sm text-text-muted">No items in your cart yet.</p>
              ) : (
                <ul className="space-y-4">
                  {resolved.map(({ line, product }) => (
                    <li key={product.slug} className="flex gap-3">
                      <Link
                        to={productDetailsPath(product.slug)}
                        onClick={closeMiniCart}
                        className="h-20 w-20 shrink-0 overflow-hidden bg-gray-100"
                      >
                        <img
                          src={getProductImage(product)}
                          alt={product.name}
                          className="h-full w-full object-cover"
                        />
                      </Link>
                      <div className="min-w-0 flex-1">
                        <Link
                          to={productDetailsPath(product.slug)}
                          onClick={closeMiniCart}
                          className="line-clamp-2 text-sm font-medium text-text hover:text-primary"
                        >
                          {product.name}
                        </Link>
                        <p className="mt-1 text-xs text-text-muted">
                          Qty {line.quantity} · {formatPrice(product.price * line.quantity)}
                        </p>
                        <button
                          type="button"
                          className="mt-2 text-xs text-danger hover:underline"
                          onClick={() => void removeItem(product.slug)}
                        >
                          Remove
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            <div className="border-t border-border p-4">
              <div className="mb-4 flex items-center justify-between text-sm">
                <span className="text-text-muted">Subtotal</span>
                <span className="font-semibold text-text">{formatPrice(totals.subtotal)}</span>
              </div>
              <div className="space-y-2">
                <Link to={ROUTES.CART} onClick={closeMiniCart} className="block">
                  <Button type="button" variant="outline" fullWidth>
                    View cart
                  </Button>
                </Link>
                <Link to={ROUTES.CHECKOUT} onClick={closeMiniCart} className="block">
                  <Button type="button" fullWidth>
                    Checkout
                  </Button>
                </Link>
              </div>
            </div>
          </motion.aside>
        </>
      ) : null}
    </AnimatePresence>
  )
}
