import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import { mapPagination, type ApiEnvelope, type BackendPagination, type PaginatedResult } from './types'

export interface OrderItem {
  id: string
  productId?: string
  productName: string
  sku: string
  thumbnailUrl?: string
  quantity: number
  unitPrice: number
  lineTotal: number
}

export interface Order {
  id: string
  orderNumber: string
  invoiceNumber?: string
  customerId: string
  status: string
  paymentStatus: string
  subtotal: number
  shippingAmount: number
  taxAmount: number
  discountAmount: number
  total: number
  currency: string
  couponCode?: string
  notes?: string
  itemCount: number
  items: OrderItem[]
  createdAt: string
  updatedAt: string
}

function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isNaN(n) ? fallback : n
  }
  return fallback
}

function mapOrderItem(raw: Record<string, unknown>): OrderItem {
  return {
    id: String(raw.id),
    productId: raw.product_id ? String(raw.product_id) : undefined,
    productName: String(raw.product_name ?? ''),
    sku: String(raw.sku ?? ''),
    thumbnailUrl: raw.thumbnail_url ? String(raw.thumbnail_url) : undefined,
    quantity: num(raw.quantity, 1),
    unitPrice: num(raw.unit_price),
    lineTotal: num(raw.line_total),
  }
}

export function mapOrder(raw: Record<string, unknown>): Order {
  return {
    id: String(raw.id),
    orderNumber: String(raw.order_number ?? ''),
    invoiceNumber: raw.invoice_number ? String(raw.invoice_number) : undefined,
    customerId: String(raw.customer_id ?? ''),
    status: String(raw.status ?? ''),
    paymentStatus: String(raw.payment_status ?? ''),
    subtotal: num(raw.subtotal),
    shippingAmount: num(raw.shipping_amount),
    taxAmount: num(raw.tax_amount),
    discountAmount: num(raw.discount_amount),
    total: num(raw.total),
    currency: String(raw.currency ?? 'INR'),
    couponCode: raw.coupon_code ? String(raw.coupon_code) : undefined,
    notes: raw.notes ? String(raw.notes) : undefined,
    itemCount: num(raw.item_count),
    items: Array.isArray(raw.items)
      ? raw.items.map((i) => mapOrderItem(i as Record<string, unknown>))
      : [],
    createdAt: String(raw.created_at ?? ''),
    updatedAt: String(raw.updated_at ?? ''),
  }
}

export const ordersApi = {
  async list(params?: { page?: number; page_size?: number }): Promise<PaginatedResult<Order>> {
    const { data } = await apiClient.get<
      ApiEnvelope<Record<string, unknown>[]> & { pagination?: BackendPagination | null }
    >('/orders', { params })
    return {
      items: (data.data ?? []).map(mapOrder),
      pagination: mapPagination(data.pagination),
      message: data.message || '',
    }
  },

  async getById(id: string): Promise<Order> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(`/orders/${id}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Not found'))
    return mapOrder(data.data)
  },

  async cancel(id: string): Promise<Order> {
    const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(`/orders/${id}/cancel`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed'))
    return mapOrder(data.data)
  },

  async timeline(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<{ order_id: string; events: unknown[] }>>(
      `/orders/${id}/timeline`,
    )
    return data.data
  },

  async invoice(id: string) {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(`/orders/${id}/invoice`)
    return data.data
  },
}
