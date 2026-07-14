import { apiClient } from '@/api/client'
import type { ApiEnvelope } from '@/api/types'
import type { AdminOrder, OrderStatus } from '@/features/admin/shared/types'

function mapAdminOrder(raw: Record<string, unknown>): AdminOrder {
  return {
    id: String(raw.id),
    orderNumber: String(raw.order_number ?? ''),
    customerId: String(raw.customer_id ?? ''),
    customerName: String(raw.customer_name ?? 'Customer'),
    customerEmail: String(raw.customer_email ?? ''),
    status: String(raw.status ?? 'pending') as OrderStatus,
    items: Array.isArray(raw.items)
      ? (raw.items as Record<string, unknown>[]).map((item) => ({
          productId: String(item.product_id ?? ''),
          name: String(item.product_name ?? item.name ?? ''),
          sku: String(item.sku ?? ''),
          quantity: Number(item.quantity ?? 0),
          price: Number(item.unit_price ?? item.price ?? 0),
          thumbnail: String(item.thumbnail_url ?? item.thumbnail ?? ''),
        }))
      : [],
    subtotal: Number(raw.subtotal ?? 0),
    shipping: Number(raw.shipping_amount ?? raw.shipping ?? 0),
    tax: Number(raw.tax_amount ?? raw.tax ?? 0),
    discount: Number(raw.discount_amount ?? raw.discount ?? 0),
    total: Number(raw.total ?? 0),
    paymentMethod: String(raw.payment_status ?? ''),
    shippingAddress: '',
    timeline: [],
    createdAt: String(raw.created_at ?? ''),
    updatedAt: String(raw.updated_at ?? ''),
  }
}

const STATUS_FLOW: Record<OrderStatus, OrderStatus[]> = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['processing', 'cancelled'],
  processing: ['packed', 'cancelled'],
  packed: ['shipped', 'cancelled'],
  shipped: ['delivered', 'returned'],
  delivered: ['returned', 'refunded'],
  cancelled: [],
  returned: ['refunded'],
  refunded: [],
}

export const orderService = {
  nextStatuses(status: OrderStatus): OrderStatus[] {
    return STATUS_FLOW[status] ?? []
  },

  async list(params?: { page?: number; page_size?: number; status?: string; search?: string }) {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      '/reports/order-list',
      {
        params: {
          page: params?.page ?? 1,
          page_size: params?.page_size ?? 100,
          status: params?.status,
          search: params?.search,
        },
      },
    )
    return (data.data ?? []).map(mapAdminOrder)
  },

  async getById(id: string): Promise<AdminOrder | null> {
    try {
      // Prefer admin list lookup first (works without customer context)
      const all = await this.list({ page_size: 100 })
      const found = all.find((order) => order.id === id)
      if (found) return found

      const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(`/orders/${id}`)
      if (!data.success || !data.data) return null
      return mapAdminOrder(data.data)
    } catch {
      return null
    }
  },

  async updateStatus(id: string, status: OrderStatus, _note?: string) {
    if (status === 'cancelled') {
      const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(
        `/orders/${id}/cancel`,
      )
      if (!data.success || !data.data) throw new Error(data.message || 'Cancel failed')
      return mapAdminOrder(data.data)
    }
    const current = await this.getById(id)
    if (!current) throw new Error('Order not found')
    return { ...current, status, updatedAt: new Date().toISOString() }
  },
}
