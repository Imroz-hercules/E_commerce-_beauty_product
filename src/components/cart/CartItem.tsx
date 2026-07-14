import { Link } from 'react-router-dom'
import type { Product } from '@/types'
import { productDetailsPath } from '@/constants'
import { QuantitySelector } from '@/components/product/QuantitySelector'
import { ProductPrice } from '@/components/product/ProductPrice'
import { StockIndicator } from '@/components/product/StockIndicator'
import { GSTLabel } from '@/components/product/GSTLabel'
import { getProductImage, formatPrice, cn } from '@/utils'
import { RemoveButton } from './RemoveButton'
import { SaveForLaterButton } from './SaveForLaterButton'
import { WishlistButton } from '@/components/product/WishlistButton'

interface CartItemProps {
  product: Product
  quantity: number
  estimatedDelivery?: string
  onQuantityChange: (quantity: number) => void
  onRemove: () => void
  onSaveForLater: () => void
  className?: string
}

export function CartItem({
  product,
  quantity,
  estimatedDelivery = '3–5 business days',
  onQuantityChange,
  onRemove,
  onSaveForLater,
  className,
}: CartItemProps) {
  const lineTotal = product.price * quantity

  return (
    <article
      className={cn(
        'grid gap-4 border border-border bg-surface p-4 md:grid-cols-[120px_minmax(0,1fr)_auto]',
        className,
      )}
    >
      <Link to={productDetailsPath(product.slug)} className="aspect-square overflow-hidden bg-gray-100 md:aspect-auto md:h-28 md:w-[120px]">
        <img
          src={getProductImage(product)}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
        />
      </Link>

      <div className="min-w-0 space-y-2">
        <div>
          <p className="text-xs tracking-wide text-text-muted uppercase">{product.brand}</p>
          <h3 className="font-display text-base font-semibold text-text">
            <Link to={productDetailsPath(product.slug)} className="hover:text-primary">
              {product.name}
            </Link>
          </h3>
          <p className="mt-1 text-xs text-text-muted">SKU: {product.sku}</p>
        </div>

        <ProductPrice price={product.price} mrp={product.mrp} discount={product.discount} size="sm" />
        <GSTLabel gstPercentage={product.gstPercentage} />
        <StockIndicator stock={product.stock} />
        <p className="text-xs text-text-muted">Estimated delivery: {estimatedDelivery}</p>

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <QuantitySelector
            value={quantity}
            onChange={onQuantityChange}
            max={Math.max(1, product.stock || 1)}
          />
          <SaveForLaterButton onClick={onSaveForLater} />
          <RemoveButton onClick={onRemove} />
          <WishlistButton productName={product.name} productSlug={product.slug} />
        </div>
      </div>

      <div className="text-left md:text-right">
        <p className="text-xs text-text-muted">Subtotal</p>
        <p className="font-semibold text-text">{formatPrice(lineTotal)}</p>
      </div>
    </article>
  )
}
