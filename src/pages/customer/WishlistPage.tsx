import { useMemo } from 'react'
import { PageContainer } from '@/components/common/PageContainer'
import { PageHeader } from '@/components/common/PageHeader'
import { WishlistGrid, EmptyWishlist } from '@/components/wishlist'
import { ROUTES } from '@/constants'
import { useCartStore, useWishlistStore } from '@/store'
import { cartLineToProduct } from '@/utils/cart'
import type { Product } from '@/types'

export function WishlistPage() {
  const items = useWishlistStore((state) => state.items)
  const removeItem = useWishlistStore((state) => state.removeItem)
  const addToCart = useCartStore((state) => state.addItem)

  const wishlistProducts = useMemo(
    () =>
      items.map((item) =>
        cartLineToProduct({
          slug: item.slug,
          productId: item.productId,
          quantity: 1,
          name: item.name,
          price: item.price,
          thumbnail: item.thumbnail,
        }),
      ),
    [items],
  )

  const handleMoveToCart = (slug: string) => {
    const line = items.find((item) => item.slug === slug)
    void addToCart(slug, 1, {
      productId: line?.productId,
      name: line?.name,
      price: line?.price,
      thumbnail: line?.thumbnail,
    })
    void removeItem(slug)
  }

  return (
    <div>
      <PageContainer>
        <PageHeader
          title="Wishlist"
          description="Products you’ve saved for later inspiration."
          breadcrumbs={[
            { label: 'Home', href: ROUTES.HOME },
            { label: 'Wishlist' },
          ]}
        />

        {wishlistProducts.length === 0 ? (
          <EmptyWishlist />
        ) : (
          <WishlistGrid
            products={wishlistProducts as Product[]}
            onMoveToCart={handleMoveToCart}
            onRemove={(slug) => void removeItem(slug)}
          />
        )}
      </PageContainer>
    </div>
  )
}
