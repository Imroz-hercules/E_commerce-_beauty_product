import { Link } from 'react-router-dom'
import type { Product } from '@/types'
import { productDetailsPath } from '@/constants'
import { cn, getProductImage } from '@/utils'
import { ProductPrice } from './ProductPrice'

interface CompactProductCardProps {
  product: Product
  className?: string
}

export function CompactProductCard({ product, className }: CompactProductCardProps) {
  return (
    <article className={cn('flex gap-3', className)}>
      <Link to={productDetailsPath(product.slug)} className="h-20 w-20 shrink-0 overflow-hidden bg-gray-100">
        <img src={getProductImage(product)} alt={product.name} className="h-full w-full object-cover" loading="lazy" />
      </Link>
      <div className="min-w-0">
        <p className="text-xs text-text-muted">{product.brand}</p>
        <h3 className="truncate font-medium text-text">
          <Link to={productDetailsPath(product.slug)} className="hover:text-primary">
            {product.name}
          </Link>
        </h3>
        <ProductPrice price={product.price} mrp={product.mrp} size="sm" className="mt-1" />
      </div>
    </article>
  )
}
