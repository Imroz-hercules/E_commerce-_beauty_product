import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import { mapPagination, type ApiEnvelope, type BackendPagination, type PaginatedResult } from './types'

export interface Coupon {
  id: string
  code: string
  type: string
  value: number
  usageLimit?: number
  usageCount?: number
  minOrder?: number
  isActive?: boolean
  startsAt?: string
  expiresAt?: string
  description?: string
  raw: Record<string, unknown>
}

export interface Banner {
  id: string
  title: string
  subtitle?: string
  imageUrl: string
  href: string
  bannerType: string
  position?: string
  sortOrder: number
  isActive: boolean
  startsAt?: string
  endsAt?: string
  raw: Record<string, unknown>
}

function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isNaN(n) ? fallback : n
  }
  return fallback
}

function mapCoupon(raw: Record<string, unknown>): Coupon {
  return {
    id: String(raw.id),
    code: String(raw.code ?? ''),
    type: String(raw.discount_type ?? raw.type ?? 'percent'),
    value: num(raw.discount_value ?? raw.value),
    usageLimit: raw.usage_limit != null ? num(raw.usage_limit) : undefined,
    usageCount: raw.usage_count != null ? num(raw.usage_count) : undefined,
    minOrder: raw.min_order != null ? num(raw.min_order) : undefined,
    isActive: raw.is_active != null ? Boolean(raw.is_active) : undefined,
    startsAt: raw.starts_at ? String(raw.starts_at) : undefined,
    expiresAt: raw.expires_at ? String(raw.expires_at) : undefined,
    description: raw.description ? String(raw.description) : undefined,
    raw,
  }
}

function mapBanner(raw: Record<string, unknown>): Banner {
  return {
    id: String(raw.id),
    title: String(raw.title ?? ''),
    subtitle: raw.subtitle ? String(raw.subtitle) : undefined,
    imageUrl: String(raw.image_url ?? ''),
    href: String(raw.href ?? ''),
    bannerType: String(raw.banner_type ?? 'homepage'),
    position: raw.position ? String(raw.position) : undefined,
    sortOrder: num(raw.sort_order),
    isActive: Boolean(raw.is_active),
    startsAt: raw.starts_at ? String(raw.starts_at) : undefined,
    endsAt: raw.ends_at ? String(raw.ends_at) : undefined,
    raw,
  }
}

export const marketingApi = {
  async listCoupons(params?: { page?: number; page_size?: number }): Promise<PaginatedResult<Coupon>> {
    const { data } = await apiClient.get<
      ApiEnvelope<Record<string, unknown>[]> & { pagination?: BackendPagination | null }
    >('/coupons', { params })
    return {
      items: (data.data ?? []).map(mapCoupon),
      pagination: mapPagination(data.pagination),
      message: data.message || '',
    }
  },

  async createCoupon(body: Record<string, unknown>): Promise<Coupon> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/coupons', body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCoupon(data.data)
  },

  async updateCoupon(id: string, body: Record<string, unknown>): Promise<Coupon> {
    const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(`/coupons/${id}`, body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCoupon(data.data)
  },

  async deleteCoupon(id: string) {
    await apiClient.delete(`/coupons/${id}`)
  },

  async validateCoupon(body: {
    code: string
    subtotal: number
    customer_id?: string
    product_ids?: string[]
    brand_ids?: string[]
    category_ids?: string[]
    is_first_order?: boolean
  }) {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/coupons/validate', body)
    return data.data
  },

  async listBanners(admin = false): Promise<{ items: Banner[]; pagination: ReturnType<typeof mapPagination> }> {
    const { data } = await apiClient.get<
      ApiEnvelope<Record<string, unknown>[]> & { pagination?: BackendPagination | null }
    >('/banners', { params: admin ? { admin: true } : undefined })
    return {
      items: (data.data ?? []).map(mapBanner),
      pagination: mapPagination(data.pagination),
    }
  },

  async createBanner(body: Record<string, unknown>): Promise<Banner> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/banners', body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapBanner(data.data)
  },

  async updateBanner(id: string, body: Record<string, unknown>): Promise<Banner> {
    const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(`/banners/${id}`, body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapBanner(data.data)
  },

  async deleteBanner(id: string) {
    await apiClient.delete(`/banners/${id}`)
  },

  async listProductReviews(productId: string) {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      `/reviews/product/${productId}`,
    )
    return data.data ?? []
  },

  async createReview(body: { product_id: string; rating: number; title?: string; body: string }) {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/reviews', body)
    return data.data
  },

  async updateReview(id: string, body: Record<string, unknown>) {
    const { data } = await apiClient.put<ApiEnvelope<Record<string, unknown>>>(`/reviews/${id}`, body)
    return data.data
  },

  async deleteReview(id: string) {
    await apiClient.delete(`/reviews/${id}`)
  },
}
