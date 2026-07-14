import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import { mapPagination, type ApiEnvelope, type BackendPagination, type PaginatedResult } from './types'
import type { Brand, Category, Product, Review } from '@/types'
import { imageService } from '@/services/media/imageService'

function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isNaN(n) ? fallback : n
  }
  return fallback
}

interface BackendProduct {
  id: string
  name: string
  slug: string
  sku?: string
  short_description?: string | null
  description?: string | null
  price: number | string
  mrp?: number | string | null
  discount_percent?: number | string | null
  gst_percent?: number | string | null
  thumbnail_url?: string | null
  tags?: string[] | null
  status?: string
  is_featured?: boolean
  is_best_seller?: boolean
  is_new_arrival?: boolean
  category_id?: string | null
  brand_id?: string | null
  category?: { id: string; name: string; slug: string } | null
  brand?: { id: string; name: string; slug: string } | null
  images?: Array<{ image_url?: string; url?: string } | string> | null
  inventory?: {
    quantity?: number
    available_quantity?: number
    low_stock_threshold?: number
  } | null
  created_at?: string
  updated_at?: string
  rating?: number | string | null
  review_count?: number | null
}

interface BackendCategory {
  id: string
  name: string
  slug: string
  description?: string | null
  image_url?: string | null
  icon?: string | null
  is_active?: boolean
  product_count?: number | null
  parent_id?: string | null
  sort_order?: number | null
  seo_title?: string | null
  seo_description?: string | null
  created_at?: string
}

interface BackendBrand {
  id: string
  name: string
  slug: string
  description?: string | null
  logo_url?: string | null
  banner_url?: string | null
  website_url?: string | null
  is_active?: boolean
  product_count?: number | null
  created_at?: string
}

interface BackendBanner {
  id: string
  title: string
  subtitle?: string | null
  image_url?: string | null
  href?: string | null
  banner_type?: string
  position?: string | null
  sort_order?: number
  is_active?: boolean
}

interface BackendReview {
  id: string
  product_id: string
  customer_id?: string | null
  rating: number
  title?: string | null
  body?: string | null
  status?: string
  reply?: string | null
  is_verified_purchase?: boolean
  created_at?: string
}

export function mapProduct(raw: BackendProduct): Product {
  const images =
    raw.images
      ?.map((img) => (typeof img === 'string' ? img : img.image_url || img.url || ''))
      .filter(Boolean)
      .map((url) => imageService.resolveUrl(url)) ?? []
  const thumbnail = imageService.resolveUrl(raw.thumbnail_url || images[0] || '')
  const price = num(raw.price)
  const mrp = num(raw.mrp, price)
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    brand: raw.brand?.name ?? '',
    brandSlug: raw.brand?.slug ?? '',
    category: raw.category?.name ?? '',
    categorySlug: raw.category?.slug ?? '',
    description: raw.description ?? '',
    shortDescription: raw.short_description ?? '',
    ingredients: '',
    howToUse: '',
    benefits: [],
    price,
    mrp,
    discount: num(raw.discount_percent),
    gstPercentage: num(raw.gst_percent),
    stock: raw.inventory?.available_quantity ?? raw.inventory?.quantity ?? 0,
    sku: raw.sku ?? '',
    rating: num(raw.rating),
    reviewCount: raw.review_count ?? 0,
    images: images.length ? images : thumbnail ? [thumbnail] : [],
    thumbnail,
    tags: raw.tags ?? [],
    featured: Boolean(raw.is_featured),
    newArrival: Boolean(raw.is_new_arrival),
    bestSeller: Boolean(raw.is_best_seller),
    createdAt: raw.created_at ?? '',
    updatedAt: raw.updated_at ?? '',
  }
}

export function mapCategory(raw: BackendCategory): Category {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    image: imageService.resolveUrl(raw.image_url ?? ''),
    description: raw.description ?? undefined,
    productCount: raw.product_count ?? undefined,
  }
}

export function mapBrand(raw: BackendBrand): Brand {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    logo: imageService.resolveUrl(raw.logo_url ?? ''),
    description: raw.description ?? undefined,
    banner: raw.banner_url ? imageService.resolveUrl(raw.banner_url) : undefined,
  }
}

export function mapReview(raw: BackendReview, productSlug = ''): Review {
  return {
    id: raw.id,
    productId: raw.product_id,
    productSlug,
    name: 'Customer',
    photo: '',
    rating: raw.rating,
    review: raw.body ?? '',
    date: raw.created_at ?? '',
    verified: Boolean(raw.is_verified_purchase),
  }
}

export type ProductListParams = {
  page?: number
  page_size?: number
  search?: string
  brand?: string
  category?: string
  status?: string
  sort?: string
  direction?: string
  min_price?: number
  max_price?: number
  featured?: boolean
  best_seller?: boolean
  new_arrival?: boolean
  in_stock?: boolean
  min_rating?: number
  min_discount?: number
}

async function listProducts(
  path: string,
  params?: ProductListParams,
): Promise<PaginatedResult<Product>> {
  try {
    const { data } = await apiClient.get<
      ApiEnvelope<BackendProduct[]> & { pagination?: BackendPagination | null }
    >(path, { params })
    if (!data.success) {
      throw new Error(data.message || 'Failed to load products')
    }
    return {
      items: (data.data ?? []).map(mapProduct),
      pagination: mapPagination(data.pagination),
      message: data.message || '',
    }
  } catch (error) {
    throw ApiErrorHandler.toApiError(error)
  }
}

export const catalogApi = {
  listProducts: (params?: ProductListParams) => listProducts('/products', params),
  shop: (params?: ProductListParams) => listProducts('/shop', params),
  search: (params?: ProductListParams) => listProducts('/search', params),

  async getProductBySlug(slug: string): Promise<Product> {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct>>(`/products/slug/${slug}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Not found'))
    return mapProduct(data.data)
  },

  async getProductById(id: string): Promise<Product> {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct>>(`/products/${id}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Not found'))
    return mapProduct(data.data)
  },

  async getRelated(productId: string): Promise<Product[]> {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct[]>>(`/products/related/${productId}`)
    return (data.data ?? []).map(mapProduct)
  },

  async createProduct(body: Record<string, unknown>) {
    const { data } = await apiClient.post<ApiEnvelope<BackendProduct>>('/products', body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Create failed'))
    return mapProduct(data.data)
  },

  async updateProduct(id: string, body: Record<string, unknown>) {
    const { data } = await apiClient.put<ApiEnvelope<BackendProduct>>(`/products/${id}`, body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Update failed'))
    return mapProduct(data.data)
  },

  async deleteProduct(id: string) {
    await apiClient.delete(`/products/${id}`)
  },

  async patchProductStatus(id: string, status: string) {
    const { data } = await apiClient.patch<ApiEnvelope<BackendProduct>>(`/products/${id}/status`, { status })
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Update failed'))
    return mapProduct(data.data)
  },

  async listCategories(params?: { page?: number; page_size?: number; active_only?: boolean }) {
    const { data } = await apiClient.get<
      ApiEnvelope<BackendCategory[]> & { pagination?: BackendPagination | null }
    >('/categories', { params })
    return {
      items: (data.data ?? []).map(mapCategory),
      pagination: mapPagination(data.pagination),
      raw: data.data ?? [],
    }
  },

  async getCategory(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<BackendCategory>>(`/categories/${id}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Not found'))
    return { mapped: mapCategory(data.data), raw: data.data }
  },

  async createCategory(body: Record<string, unknown>) {
    const { data } = await apiClient.post<ApiEnvelope<BackendCategory>>('/categories', body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Create failed'))
    return { mapped: mapCategory(data.data), raw: data.data }
  },

  async updateCategory(id: string, body: Record<string, unknown>) {
    const { data } = await apiClient.put<ApiEnvelope<BackendCategory>>(`/categories/${id}`, body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Update failed'))
    return { mapped: mapCategory(data.data), raw: data.data }
  },

  async deleteCategory(id: string) {
    await apiClient.delete(`/categories/${id}`)
  },

  async listBrands(params?: { page?: number; page_size?: number; active_only?: boolean }) {
    const { data } = await apiClient.get<
      ApiEnvelope<BackendBrand[]> & { pagination?: BackendPagination | null }
    >('/brands', { params })
    return {
      items: (data.data ?? []).map(mapBrand),
      pagination: mapPagination(data.pagination),
      raw: data.data ?? [],
    }
  },

  async getBrand(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<BackendBrand>>(`/brands/${id}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Not found'))
    return { mapped: mapBrand(data.data), raw: data.data }
  },

  async createBrand(body: Record<string, unknown>) {
    const { data } = await apiClient.post<ApiEnvelope<BackendBrand>>('/brands', body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Create failed'))
    return { mapped: mapBrand(data.data), raw: data.data }
  },

  async updateBrand(id: string, body: Record<string, unknown>) {
    const { data } = await apiClient.put<ApiEnvelope<BackendBrand>>(`/brands/${id}`, body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Update failed'))
    return { mapped: mapBrand(data.data), raw: data.data }
  },

  async deleteBrand(id: string) {
    await apiClient.delete(`/brands/${id}`)
  },

  async homeFeatured(limit = 12) {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct[]>>('/home/featured', {
      params: { limit },
    })
    return (data.data ?? []).map(mapProduct)
  },

  async homeBestsellers(limit = 12) {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct[]>>('/home/bestsellers', {
      params: { limit },
    })
    return (data.data ?? []).map(mapProduct)
  },

  async homeTrending(limit = 12) {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct[]>>('/home/trending', {
      params: { limit },
    })
    return (data.data ?? []).map(mapProduct)
  },

  async homeNewArrivals(limit = 12) {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct[]>>('/home/new-arrivals', {
      params: { limit },
    })
    return (data.data ?? []).map(mapProduct)
  },

  async listBanners() {
    const { data } = await apiClient.get<ApiEnvelope<BackendBanner[]>>('/banners')
    return data.data ?? []
  },

  /** Expose raw backend types for admin mappers */
  _types: {} as {
    BackendProduct: BackendProduct
    BackendCategory: BackendCategory
    BackendBrand: BackendBrand
    BackendReview: BackendReview
  },
}

export type { BackendProduct, BackendCategory, BackendBrand, BackendBanner, BackendReview }
