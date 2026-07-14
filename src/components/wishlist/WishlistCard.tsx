import { Link } from 'react-router-dom'
import { Eye, Share2 } from 'lucide-react'
import type { Product } from '@/types'
import { productDetailsPath } from '@/constants'
import { ProductPrice } from '@/components/product/ProductPrice'
import { ProductRating } from '@/components/product/ProductRating'
import { getProductImage, cn } from '@/utils'
import { MoveToCartButton } from '@/components/cart/MoveToCartButton'
import { RemoveButton } from '@/components/cart/RemoveButton'
import { Button } from '@/components/ui/Button'

interface WishlistCardProps {
  product: Product
  onMoveToCart: () => void
  onRemove: () => void
  className?: string
}

export function WishlistCard({ product, onMoveToCart, onRemove, className }: WishlistCardProps) {
  return (
    <article className={cn('hover-lift flex h-full flex-col border border-border bg-surface', className)}>
      <Link to={productDetailsPath(product.slug)} className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <img
          src={getProductImage(product)}
          alt={product.name}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
          decoding="async"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="text-xs tracking-wide text-text-muted uppercase">{product.brand}</p>
        <h3 className="mt-1 font-display text-base font-semibold text-text">
          <Link to={productDetailsPath(product.slug)} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <ProductRating rating={product.rating} reviewCount={product.reviewCount} className="mt-2" />
        <ProductPrice
          price={product.price}
          mrp={product.mrp}
          discount={product.discount}
          className="mt-3"
        />

        <div className="mt-auto space-y-2 pt-4">
          <MoveToCartButton
            onClick={onMoveToCart}
            disabled={product.stock <= 0}
            fullWidth
          />
          <div className="flex gap-2">
            <Link to={productDetailsPath(product.slug)} className="flex-1">
              <Button type="button" variant="outline" size="sm" fullWidth leftIcon={<Eye className="h-3.5 w-3.5" />}>
                Quick view
              </Button>
            </Link>
            <Button type="button" variant="outline" size="sm" aria-label="Share" leftIcon={<Share2 className="h-3.5 w-3.5" />}>
              Share
            </Button>
          </div>
          <RemoveButton onClick={onRemove} className="w-full justify-center" />
        </div>
      </div>
    </article>
  )
}
