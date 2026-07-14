import { Link } from 'react-router-dom'
import { Eye, ShoppingBag } from 'lucide-react'
import type { Product } from '@/types'
import { productDetailsPath } from '@/constants'
import { cn, getProductImage } from '@/utils'
import { Button } from '@/components/ui/Button'
import { ProductPrice } from './ProductPrice'
import { ProductRating } from './ProductRating'
import { OfferBadge } from './OfferBadge'
import { WishlistButton } from './WishlistButton'
import { ProductBadge } from './ProductBadge'
import { useCartStore } from '@/store'

interface ProductCardProps {
  product: Product
  className?: string
}

export function ProductCard({ product, className }: ProductCardProps) {
  const image = getProductImage(product)
  const addItem = useCartStore((state) => state.addItem)

  return (
    <article className={cn('group hover-lift flex h-full flex-col', className)}>
      <div className="relative aspect-[3/4] overflow-hidden bg-gray-100">
        <Link
          to={productDetailsPath(product.slug)}
          className="block h-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <img
            src={image}
            alt={product.name}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            loading="lazy"
            decoding="async"
          />
        </Link>

        <div className="absolute top-3 left-3 flex flex-col gap-1">
          <OfferBadge discount={product.discount} />
          {product.newArrival ? <ProductBadge variant="info">New</ProductBadge> : null}
          {product.bestSeller ? <ProductBadge variant="dark">Best</ProductBadge> : null}
        </div>

        <WishlistButton
          productName={product.name}
          productSlug={product.slug}
          productId={product.id}
          className="absolute top-3 right-3"
        />

        <div className="pointer-events-none absolute inset-x-0 bottom-0 hidden bg-gradient-to-t from-secondary/50 to-transparent p-3 opacity-0 transition-opacity duration-300 group-hover:opacity-100 md:block">
          <div className="pointer-events-auto flex gap-2">
            <Button
              type="button"
              variant="secondary"
              size="sm"
              className="flex-1"
              leftIcon={<Eye className="h-3.5 w-3.5" />}
            >
              Quick view
            </Button>
            <Button
              type="button"
              size="sm"
              className="flex-1"
              leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
              disabled={product.stock <= 0}
              onClick={() =>
                void addItem(product.slug, 1, {
                  productId: product.id,
                  name: product.name,
                  price: product.price,
                  mrp: product.mrp,
                  thumbnail: product.thumbnail,
                  gstPercentage: product.gstPercentage,
                })
              }
            >
              Add to cart
            </Button>
          </div>
        </div>
      </div>

      <div className="mt-3 flex gap-2 md:hidden">
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="flex-1"
          leftIcon={<Eye className="h-3.5 w-3.5" />}
        >
          Quick view
        </Button>
        <Button
          type="button"
          size="sm"
          className="flex-1"
          leftIcon={<ShoppingBag className="h-3.5 w-3.5" />}
          disabled={product.stock <= 0}
          onClick={() =>
            void addItem(product.slug, 1, {
              productId: product.id,
              name: product.name,
              price: product.price,
              mrp: product.mrp,
              thumbnail: product.thumbnail,
              gstPercentage: product.gstPercentage,
            })
          }
        >
          Add
        </Button>
      </div>

      <div className="flex flex-1 flex-col gap-1 pt-3">
        <p className="text-xs tracking-wide text-text-muted uppercase">{product.brand}</p>
        <h3 className="font-display text-base font-medium text-text">
          <Link
            to={productDetailsPath(product.slug)}
            className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
          >
            {product.name}
          </Link>
        </h3>
        <ProductRating rating={product.rating} reviewCount={product.reviewCount} />
        <ProductPrice
          price={product.price}
          mrp={product.mrp}
          discount={product.discount}
          className="mt-auto pt-2"
        />
      </div>
    </article>
  )
}
