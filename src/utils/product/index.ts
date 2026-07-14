import type { Product, ProductFilterState, ProductSortOption } from '@/types'
import { imageService } from '@/services/media/imageService'

export function getProductImage(product: Product): string {
  const raw = product.thumbnail || product.images[0] || ''
  return imageService.resolveUrl(raw)
}

export function isInStock(product: Product): boolean {
  return product.stock > 0
}

export const DEFAULT_FILTER_STATE: ProductFilterState = {
  categories: [],
  brands: [],
  minPrice: 0,
  maxPrice: 200,
  minRating: 0,
  inStockOnly: false,
  onSale: false,
  newArrival: false,
  bestSeller: false,
  query: '',
}

export function filterProducts(products: Product[], filters: ProductFilterState): Product[] {
  return products.filter((product) => {
    if (filters.categories.length > 0 && !filters.categories.includes(product.categorySlug)) {
      return false
    }
    if (filters.brands.length > 0 && !filters.brands.includes(product.brandSlug)) {
      return false
    }
    if (product.price < filters.minPrice || product.price > filters.maxPrice) {
      return false
    }
    if (filters.minRating > 0 && product.rating < filters.minRating) {
      return false
    }
    if (filters.inStockOnly && product.stock <= 0) {
      return false
    }
    if (filters.onSale && product.discount <= 0) {
      return false
    }
    if (filters.newArrival && !product.newArrival) {
      return false
    }
    if (filters.bestSeller && !product.bestSeller) {
      return false
    }
    if (filters.query) {
      const q = filters.query.toLowerCase()
      const haystack = [
        product.name,
        product.brand,
        product.category,
        product.shortDescription,
        ...product.tags,
      ]
        .join(' ')
        .toLowerCase()
      if (!haystack.includes(q)) return false
    }
    return true
  })
}

export function sortProducts(products: Product[], sort: ProductSortOption): Product[] {
  const next = [...products]
  switch (sort) {
    case 'price-asc':
      return next.sort((a, b) => a.price - b.price)
    case 'price-desc':
      return next.sort((a, b) => b.price - a.price)
    case 'best-selling':
      return next.sort((a, b) => Number(b.bestSeller) - Number(a.bestSeller) || b.reviewCount - a.reviewCount)
    case 'rating':
      return next.sort((a, b) => b.rating - a.rating)
    case 'newest':
    case 'newest-first':
    default:
      return next.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      )
  }
}

export function paginateProducts<T>(items: T[], page: number, pageSize: number) {
  const total = items.length
  const totalPages = Math.max(1, Math.ceil(total / pageSize))
  const currentPage = Math.min(Math.max(1, page), totalPages)
  const start = (currentPage - 1) * pageSize
  return {
    items: items.slice(start, start + pageSize),
    total,
    totalPages,
    currentPage,
  }
}

export function getProductsBySlugs(products: Product[], slugs: string[]): Product[] {
  return slugs
    .map((slug) => products.find((product) => product.slug === slug))
    .filter((product): product is Product => Boolean(product))
}
