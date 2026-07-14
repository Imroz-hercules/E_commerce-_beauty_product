import type { Product } from '@/types'
import { ProductGrid } from './ProductGrid'
import { SectionHeading } from '@/components/home/SectionHeading'

interface RecentlyViewedProps {
  products: Product[]
}

export function RecentlyViewed({ products }: RecentlyViewedProps) {
  if (products.length === 0) return null

  return (
    <section aria-labelledby="recent-heading" className="mt-16">
      <SectionHeading id="recent-heading" title="Recently viewed" description="Pick up where you left off." />
      <ProductGrid products={products} columns="horizontal" />
    </section>
  )
}
