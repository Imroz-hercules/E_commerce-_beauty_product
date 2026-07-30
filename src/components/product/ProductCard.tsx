import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { Product } from '@/types'
import { productDetailsPath } from '@/constants'
import { appConfig } from '@/config'
import { cn, getProductImage, formatPrice } from '@/utils'
import { LazyImage } from '@/components/common/LazyImage'
import { WishlistButton } from './WishlistButton'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const image = getProductImage(product)
  const [failed, setFailed] = useState(false)
  const showImage = Boolean(image) && !failed

  return (
    <article className={cn('group flex h-full min-w-0 flex-col items-center text-center', className)}>
      <div className="relative w-full overflow-hidden bg-gray-100">
        <Link
          to={productDetailsPath(product.slug)}
          className="relative block aspect-[3/4] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
        >
          {showImage ? (
            <LazyImage
              src={image}
              alt={product.name}
              className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
              onError={() => setFailed(true)}
            />
          ) : (
            <div
              className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-gray-100 to-gray-200"
              aria-hidden
            >
              <span className="font-display text-2xl font-medium tracking-[-0.03em] text-text/25">
                {product.name.slice(0, 1).toUpperCase()}
              </span>
            </div>
          )}
        </Link>
        {appConfig.commerceEnabled ? (
          <WishlistButton
            productName={product.name}
            productSlug={product.slug}
            productId={product.id}
            className="absolute top-2 right-2 z-10 opacity-100 sm:opacity-0 sm:transition-opacity sm:group-hover:opacity-100"
          />
        ) : null}
      </div>

      <div className="flex w-full min-w-0 flex-1 flex-col items-center gap-0.5 px-0.5 pt-3 sm:gap-1 sm:px-1 sm:pt-5">
        <h3 className="line-clamp-2 w-full text-[12px] leading-snug font-semibold tracking-wide text-text sm:text-[13px] md:text-sm">
          <Link
            to={productDetailsPath(product.slug)}
            className="transition-opacity hover:opacity-60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {product.name}
          </Link>
        </h3>
        <p className="text-[13px] text-text-muted sm:text-sm">{formatPrice(product.price)}</p>
      </div>
    </article>
  )
}
