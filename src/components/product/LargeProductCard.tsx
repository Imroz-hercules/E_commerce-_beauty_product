import { Link } from 'react-router-dom'
import type { Product } from '@/types'
import { productDetailsPath } from '@/constants'
import { cn, getProductImage } from '@/utils'
import { ProductPrice } from './ProductPrice'
import { ProductRating } from './ProductRating'
import { OfferBadge } from './OfferBadge'
import { AddToCartButton } from './AddToCartButton'
import { WishlistButton } from './WishlistButton'

interface LargeProductCardProps {
  product: Product
  className?: string
}

export function LargeProductCard({ product, className }: LargeProductCardProps) {
  return (
    <article
      className={cn(
        'hover-lift grid gap-4 overflow-hidden border border-border bg-surface md:grid-cols-2',
        className,
      )}
    >
      <Link to={productDetailsPath(product.slug)} className="relative aspect-[4/5] md:aspect-auto md:min-h-[320px]">
        <img
          src={getProductImage(product)}
          alt={product.name}
          className="h-full w-full object-cover"
          loading="lazy"
          decoding="async"
        />
        <OfferBadge discount={product.discount} className="absolute top-3 left-3" />
      </Link>
      <div className="flex flex-col p-5">
        <p className="text-xs tracking-wide text-text-muted uppercase">{product.brand}</p>
        <h3 className="mt-1 font-display text-xl font-semibold text-text">
          <Link to={productDetailsPath(product.slug)} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <p className="mt-2 text-sm text-text-muted">{product.shortDescription}</p>
        <ProductRating rating={product.rating} reviewCount={product.reviewCount} className="mt-3" size="md" />
        <ProductPrice price={product.price} mrp={product.mrp} discount={product.discount} size="lg" className="mt-4" />
        <div className="mt-auto flex flex-wrap gap-2 pt-6">
          <AddToCartButton productSlug={product.slug} disabled={product.stock <= 0} />
          <WishlistButton variant="button" productSlug={product.slug} productName={product.name} />
        </div>
      </div>
    </article>
  )
}
