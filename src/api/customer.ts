import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import type { ApiEnvelope } from './types'

export interface Address {
  id: string
  customerId: string
  label?: string
  addressType: string
  fullName: string
  phone?: string
  line1: string
  line2?: string
  city: string
  state?: string
  postalCode: string
  country: string
  isDefault: boolean
}

export interface CartItem {
  id: string
  productId: string
  quantity: number
  unitPrice: number
  lineTotal?: number
  product?: {
    id: string
    name: string
    slug: string
    sku?: string
    price: number
    gstPercent?: number
    thumbnailUrl?: string
  }
}

export interface Cart {
  id: string
  customerId: string
  currency: string
  items: CartItem[]
}

export interface CartSummary {
  items: CartItem[]
  subtotal: number
  discount: number
  gst: number
  shipping: number
  grandTotal: number
  itemCount: number
  totalQuantity: number
  currency: string
  validationMessages: string[]
}

export interface WishlistItem {
  id: string
  productId: string
  product?: {
    id: string
    name: string
    slug: string
    sku?: string
    price: number
    thumbnailUrl?: string
  }
  createdAt: string
}

function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isNaN(n) ? fallback : n
  }
  return fallback
}

function mapAddress(raw: Record<string, unknown>): Address {
  return {
    id: String(raw.id),
    customerId: String(raw.customer_id ?? ''),
    label: raw.label ? String(raw.label) : undefined,
    addressType: String(raw.address_type ?? 'shipping'),
    fullName: String(raw.full_name ?? ''),
    phone: raw.phone ? String(raw.phone) : undefined,
    line1: String(raw.line1 ?? ''),
    line2: raw.line2 ? String(raw.line2) : undefined,
    city: String(raw.city ?? ''),
    state: raw.state ? String(raw.state) : undefined,
    postalCode: String(raw.postal_code ?? ''),
    country: String(raw.country ?? 'IN'),
    isDefault: Boolean(raw.is_default),
  }
}

function mapCartItem(raw: Record<string, unknown>): CartItem {
  const product = raw.product as Record<string, unknown> | undefined
  return {
    id: String(raw.id),
    productId: String(raw.product_id),
    quantity: num(raw.quantity, 1),
    unitPrice: num(raw.unit_price),
    lineTotal: raw.line_total != null ? num(raw.line_total) : undefined,
    product: product
      ? {
          id: String(product.id),
          name: String(product.name ?? ''),
          slug: String(product.slug ?? ''),
          sku: product.sku ? String(product.sku) : undefined,
          price: num(product.price),
          gstPercent: product.gst_percent != null ? num(product.gst_percent) : undefined,
          thumbnailUrl: product.thumbnail_url ? String(product.thumbnail_url) : undefined,
        }
      : undefined,
  }
}

function mapCart(raw: Record<string, unknown>): Cart {
  return {
    id: String(raw.id),
    customerId: String(raw.customer_id ?? ''),
    currency: String(raw.currency ?? 'INR'),
    items: Array.isArray(raw.items) ? raw.items.map((i) => mapCartItem(i as Record<string, unknown>)) : [],
  }
}

function mapCartSummary(raw: Record<string, unknown>): CartSummary {
  return {
    items: Array.isArray(raw.items) ? raw.items.map((i) => mapCartItem(i as Record<string, unknown>)) : [],
    subtotal: num(raw.subtotal),
    discount: num(raw.discount),
    gst: num(raw.gst),
    shipping: num(raw.shipping),
    grandTotal: num(raw.grand_total),
    itemCount: num(raw.item_count),
    totalQuantity: num(raw.total_quantity),
    currency: String(raw.currency ?? 'INR'),
    validationMessages: Array.isArray(raw.validation_messages)
      ? raw.validation_messages.map(String)
      : [],
  }
}

function mapWishlistItem(raw: Record<string, unknown>): WishlistItem {
  const product = raw.product as Record<string, unknown> | undefined
  return {
    id: String(raw.id),
    productId: String(raw.product_id),
    createdAt: String(raw.created_at ?? ''),
    product: product
      ? {
          id: String(product.id),
          name: String(product.name ?? ''),
          slug: String(product.slug ?? ''),
          sku: product.sku ? String(product.sku) : undefined,
          price: num(product.price),
          thumbnailUrl: product.thumbnail_url ? String(product.thumbnail_url) : undefined,
        }
      : undefined,
  }
}

export const customerApi = {
  async getMe() {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/customers/me')
    return data.data
  },

  async updateMe(body: Record<string, unknown>) {
    const { data } = await apiClient.put<ApiEnvelope<Record<string, unknown>>>('/customers/me', body)
    return data.data
  },

  async getDashboard() {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/customers/me/dashboard')
    return data.data
  },

  async listAddresses(): Promise<Address[]> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/addresses')
    return (data.data ?? []).map(mapAddress)
  },

  async createAddress(body: {
    label?: string
    address_type?: string
    full_name: string
    phone?: string
    line1: string
    line2?: string
    city: string
    state?: string
    postal_code: string
    country?: string
    is_default?: boolean
  }): Promise<Address> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/addresses', body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapAddress(data.data)
  },

  async updateAddress(id: string, body: Record<string, unknown>): Promise<Address> {
    const { data } = await apiClient.put<ApiEnvelope<Record<string, unknown>>>(`/addresses/${id}`, body)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapAddress(data.data)
  },

  async deleteAddress(id: string) {
    await apiClient.delete(`/addresses/${id}`)
  },

  async setDefaultAddress(id: string): Promise<Address> {
    const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(`/addresses/${id}/default`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapAddress(data.data)
  },

  async getCart(): Promise<Cart> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/cart')
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCart(data.data)
  },

  async addCartItem(productId: string, quantity = 1): Promise<Cart> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/cart/items', {
      product_id: productId,
      quantity,
    })
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCart(data.data)
  },

  async updateCartItem(itemId: string, quantity: number): Promise<Cart> {
    const { data } = await apiClient.put<ApiEnvelope<Record<string, unknown>>>(`/cart/items/${itemId}`, {
      quantity,
    })
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCart(data.data)
  },

  async removeCartItem(itemId: string): Promise<Cart> {
    const { data } = await apiClient.delete<ApiEnvelope<Record<string, unknown>>>(`/cart/items/${itemId}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCart(data.data)
  },

  async clearCart(): Promise<Cart> {
    const { data } = await apiClient.delete<ApiEnvelope<Record<string, unknown>>>('/cart')
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCart(data.data)
  },

  async getCartSummary(): Promise<CartSummary> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/cart/summary')
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapCartSummary(data.data)
  },

  async getWishlist(): Promise<WishlistItem[]> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/wishlist')
    return (data.data ?? []).map(mapWishlistItem)
  },

  async addWishlistItem(productId: string): Promise<WishlistItem> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/wishlist', {
      product_id: productId,
    })
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapWishlistItem(data.data)
  },

  async removeWishlistItem(productId: string) {
    await apiClient.delete(`/wishlist/${productId}`)
  },
}
