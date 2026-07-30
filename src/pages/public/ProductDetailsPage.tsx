import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { Share2, Truck, RotateCcw } from 'lucide-react'
import { PageContainer } from '@/components/common/PageContainer'
import { Breadcrumb } from '@/components/ui/Breadcrumb'
import { Spinner } from '@/components/ui/Spinner'
import {
  ProductGallery,
  ProductPrice,
  ProductRating,
  QuantitySelector,
  AddToCartButton,
  BuyNowButton,
  WishlistButton,
  StockIndicator,
  GSTLabel,
  ReviewList,
  RelatedProducts,
  RecentlyViewed,
} from '@/components/product'
import { brandPath, categoryPath, ROUTES } from '@/constants'
import { appConfig } from '@/config'
import { useRecentlyViewedStore } from '@/store'
import { getProductImage } from '@/utils/product'
import {
  useProductBySlug,
  useRelatedProducts,
  useProductReviews,
} from '@/features/catalog'
import { useQuery } from '@tanstack/react-query'
import { catalogApi } from '@/api/catalog'

export function ProductDetailsPage() {
  const { slug } = useParams<{ slug: string }>()
  const [quantity, setQuantity] = useState(1)
  const commerceEnabled = appConfig.commerceEnabled
  const addRecent = useRecentlyViewedStore((state) => state.add)
  const recentSlugs = useRecentlyViewedStore((state) => state.slugs)

  const productQuery = useProductBySlug(slug)
  const product = productQuery.data
  const reviewsQuery = useProductReviews(product?.id)
  const relatedQuery = useRelatedProducts(product?.id)

  useEffect(() => {
    if (product) addRecent(product.slug)
  }, [product, addRecent])

  const recentQuery = useQuery({
    queryKey: ['catalog', 'recent', recentSlugs],
    queryFn: async () => {
      const slugs = recentSlugs.filter((s) => s !== product?.slug).slice(0, 4)
      const results = await Promise.all(
        slugs.map(async (s) => {
          try {
            return await catalogApi.getProductBySlug(s)
          } catch {
            return null
          }
        }),
      )
      return results.filter(Boolean)
    },
    enabled: recentSlugs.length > 0,
  })

  if (productQuery.isLoading) {
    return (
      <PageContainer>
        <div className="flex justify-center py-20">
          <Spinner />
        </div>
      </PageContainer>
    )
  }

  if (!product) {
    return (
      <PageContainer>
        <h1 className="font-display text-3xl font-semibold">Product not found</h1>
        <p className="mt-2 text-text-muted">This product could not be loaded.</p>
        <Link to={ROUTES.PRODUCTS} className="mt-6 inline-block text-primary hover:underline">
          Back to shop
        </Link>
      </PageContainer>
    )
  }

  const productReviews = reviewsQuery.data ?? []
  const related = (relatedQuery.data ?? []).slice(0, 4)
  const recentlyViewed = (recentQuery.data ?? []) as NonNullable<typeof product>[]

  return (
    <div>
      <PageContainer>
        <Breadcrumb
          items={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Products', href: ROUTES.PRODUCTS },
            { label: product.category, href: categoryPath(product.categorySlug) },
            { label: product.name },
          ]}
          className="mb-6"
        />

        <div className="grid gap-10 lg:grid-cols-2">
          <ProductGallery
            images={product.images.length ? product.images : [getProductImage(product)]}
            alt={product.name}
          />

          <div>
            <Link
              to={brandPath(product.brandSlug)}
              className="text-xs font-medium tracking-wide text-primary uppercase hover:underline"
            >
              {product.brand}
            </Link>
            <h1 className="mt-2 font-display text-3xl font-semibold text-text md:text-4xl">
              {product.name}
            </h1>
            <p className="mt-3 text-text-muted">{product.shortDescription}</p>

            <ProductRating
              rating={product.rating}
              reviewCount={product.reviewCount}
              size="md"
              className="mt-4"
            />

            <ProductPrice
              price={product.price}
              mrp={product.mrp}
              discount={product.discount}
              size="lg"
              className="mt-5"
            />
            <GSTLabel gstPercentage={product.gstPercentage} className="mt-1" />
            <StockIndicator stock={product.stock} className="mt-3" />

            <dl className="mt-5 grid grid-cols-2 gap-3 text-sm">
              <div>
                <dt className="text-text-muted">SKU</dt>
                <dd className="font-medium text-text">{product.sku}</dd>
              </div>
              <div>
                <dt className="text-text-muted">Category</dt>
                <dd>
                  <Link
                    to={categoryPath(product.categorySlug)}
                    className="font-medium text-primary hover:underline"
                  >
                    {product.category}
                  </Link>
                </dd>
              </div>
            </dl>

            <div className="mt-4 flex flex-wrap gap-2">
              {product.tags.map((tag) => (
                <span key={tag} className="rounded-md bg-gray-100 px-2 py-1 text-xs text-text-muted">
                  #{tag}
                </span>
              ))}
            </div>

            {commerceEnabled ? (
              <>
                <div className="mt-6 flex flex-wrap items-center gap-4">
                  <QuantitySelector
                    value={quantity}
                    onChange={setQuantity}
                    max={Math.max(1, product.stock || 99)}
                  />
                </div>

                <div className="mt-5 flex flex-col gap-3 sm:flex-row">
                  <AddToCartButton
                    productSlug={product.slug}
                    productId={product.id}
                    productMeta={{
                      name: product.name,
                      price: product.price,
                      mrp: product.mrp,
                      thumbnail: product.thumbnail,
                      gstPercentage: product.gstPercentage,
                    }}
                    quantity={quantity}
                    disabled={product.stock <= 0}
                    fullWidth
                    className="sm:flex-1"
                  />
                  <BuyNowButton disabled={product.stock <= 0} fullWidth className="sm:flex-1" />
                </div>
                <div className="mt-3 flex flex-wrap gap-3">
                  <WishlistButton
                    variant="button"
                    productSlug={product.slug}
                    productId={product.id}
                    productName={product.name}
                  />
                  <button
                    type="button"
                    className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-medium text-text transition-colors hover:border-primary hover:text-primary"
                  >
                    <Share2 className="h-4 w-4" />
                    Share product
                  </button>
                </div>

                <div className="mt-8 space-y-3 border-t border-border pt-6 text-sm text-text-muted">
                  <p className="flex items-start gap-2">
                    <Truck className="mt-0.5 h-4 w-4 text-primary" />
                    Free shipping on orders over $50. Usually delivered in 3–5 days.
                  </p>
                  <p className="flex items-start gap-2">
                    <RotateCcw className="mt-0.5 h-4 w-4 text-primary" />
                    Easy returns within 7 days for unused products in original packaging.
                  </p>
                </div>
              </>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to={ROUTES.PRODUCTS}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-primary px-5 text-sm font-medium text-white hover:bg-primary-hover"
                >
                  Browse collection
                </Link>
                <button
                  type="button"
                  className="inline-flex h-10 items-center gap-2 rounded-md border border-border px-4 text-sm font-medium text-text transition-colors hover:border-primary hover:text-primary"
                  onClick={() => {
                    void navigator.clipboard?.writeText(window.location.href)
                  }}
                >
                  <Share2 className="h-4 w-4" />
                  Share product
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="mt-16 grid gap-8 lg:grid-cols-2">
          <section>
            <h2 className="font-display text-xl font-semibold text-text">Product description</h2>
            <p className="mt-3 text-sm leading-relaxed text-text-muted">{product.description}</p>

            {product.benefits.length > 0 ? (
              <>
                <h3 className="mt-6 font-display text-lg font-semibold text-text">Benefits</h3>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-text-muted">
                  {product.benefits.map((benefit) => (
                    <li key={benefit}>{benefit}</li>
                  ))}
                </ul>
              </>
            ) : null}

            {product.ingredients ? (
              <>
                <h3 className="mt-6 font-display text-lg font-semibold text-text">Ingredients</h3>
                <p className="mt-2 text-sm text-text-muted">{product.ingredients}</p>
              </>
            ) : null}

            {product.howToUse ? (
              <>
                <h3 className="mt-6 font-display text-lg font-semibold text-text">How to use</h3>
                <p className="mt-2 text-sm text-text-muted">{product.howToUse}</p>
              </>
            ) : null}
          </section>

          <section>
            <h2 className="font-display text-xl font-semibold text-text">Specifications</h2>
            <dl className="mt-3 divide-y divide-border border border-border">
              {Object.entries(product.specifications ?? { SKU: product.sku, Brand: product.brand }).map(
                ([key, value]) => (
                  <div key={key} className="grid grid-cols-2 gap-2 px-4 py-3 text-sm">
                    <dt className="text-text-muted">{key}</dt>
                    <dd className="font-medium text-text">{value}</dd>
                  </div>
                ),
              )}
            </dl>
          </section>
        </div>

        <div className="mt-16">
          <ReviewList reviews={productReviews} />
        </div>

        <div className="mt-16">
          <RelatedProducts products={related} />
        </div>

        <RecentlyViewed products={recentlyViewed} />
      </PageContainer>
    </div>
  )
}
