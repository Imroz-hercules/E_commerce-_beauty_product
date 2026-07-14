export interface Product {
  id: string
  slug: string
  name: string
  brand: string
  brandSlug: string
  category: string
  categorySlug: string
  description: string
  shortDescription: string
  ingredients: string
  howToUse: string
  benefits: string[]
  price: number
  mrp: number
  discount: number
  gstPercentage: number
  stock: number
  sku: string
  rating: number
  reviewCount: number
  images: string[]
  thumbnail: string
  tags: string[]
  featured: boolean
  newArrival: boolean
  bestSeller: boolean
  trending?: boolean
  specifications?: Record<string, string>
  createdAt: string
  updatedAt: string
}

export interface Category {
  id: string
  name: string
  slug: string
  image: string
  banner?: string
  description?: string
  productCount?: number
}

export interface Brand {
  id: string
  name: string
  slug: string
  logo: string
  description?: string
  banner?: string
}

export interface Review {
  id: string
  productId: string
  productSlug: string
  name: string
  photo: string
  rating: number
  review: string
  date: string
  verified: boolean
  images?: string[]
}

export interface Collection {
  id: string
  title: string
  description: string
  image: string
  href: string
}

export interface HeroSlide {
  id: string
  heading: string
  description: string
  ctaLabel: string
  ctaHref: string
  image: string
}

export interface OfferBannerData {
  id: string
  eyebrow: string
  title: string
  subtitle: string
  description: string
  ctaLabel: string
  ctaHref: string
  image: string
}

export interface Testimonial {
  id: string
  name: string
  photo: string
  rating: number
  review: string
}

export interface InstagramItem {
  id: string
  image: string
  alt: string
  href: string
}

export interface AnnouncementData {
  shipping: string
  offer: string
  support: string
}

export type ProductSortOption =
  | 'newest'
  | 'price-asc'
  | 'price-desc'
  | 'best-selling'
  | 'rating'
  | 'newest-first'

export interface ProductFilterState {
  categories: string[]
  brands: string[]
  minPrice: number
  maxPrice: number
  minRating: number
  inStockOnly: boolean
  onSale: boolean
  newArrival: boolean
  bestSeller: boolean
  query: string
}
