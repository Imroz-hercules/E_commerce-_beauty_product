import type { Product } from '@/types'
import { ProductGrid } from './ProductGrid'
import { SectionHeading } from '@/components/home/SectionHeading'

interface RelatedProductsProps {
  products: Product[]
}

export function RelatedProducts({ products }: RelatedProductsProps) {
  if (products.length === 0) return null

  return (
    <section aria-labelledby="related-heading">
      <SectionHeading id="related-heading" title="Related products" description="You may also like these picks." />
      <ProductGrid products={products} columns="horizontal" />
    </section>
  )
}
