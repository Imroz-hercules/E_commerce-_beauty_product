import { apiClient } from '@/api/client'
import { ApiErrorHandler } from '@/api/errors'
import type { ApiEnvelope } from '@/api/types'
import type {
  ProductSearchHit,
  QrPaymentResponse,
  PaymentStatusResponse,
  HistoryRow,
  HistoryFilters,
  Invoice,
  SalesReturn,
} from '../types/billing'

function toCamelCase(obj: unknown): unknown {
  if (Array.isArray(obj)) return obj.map(toCamelCase)
  if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj as Record<string, unknown>).reduce(
      (acc, key) => {
        const camelKey = key.replace(/_([a-z])/g, (_, letter: string) => letter.toUpperCase())
        acc[camelKey] = toCamelCase((obj as Record<string, unknown>)[key])
        return acc
      },
      {} as Record<string, unknown>,
    )
  }
  return obj
}

function mapProduct(raw: Record<string, unknown>): ProductSearchHit {
  return {
    id: String(raw.id),
    name: String(raw.name ?? ''),
    sku: String(raw.sku ?? ''),
    barcode: raw.barcode ? String(raw.barcode) : undefined,
    price: Number(raw.price ?? 0),
    gstPercent: Number(raw.gst_percent ?? raw.gstPercent ?? 0),
    hsnCode: raw.hsn_code || raw.hsnCode ? String(raw.hsn_code ?? raw.hsnCode) : undefined,
    imageUrl: raw.thumbnail_url || raw.imageUrl ? String(raw.thumbnail_url ?? raw.imageUrl) : undefined,
    stock: Number(raw.available ?? raw.stock ?? 0),
  }
}

export interface BillingCustomerHit {
  id: string
  customerNumber?: string
  firstName: string
  lastName: string
  email: string
  phone?: string
}

function mapCustomer(raw: Record<string, unknown>): BillingCustomerHit {
  return {
    id: String(raw.id),
    customerNumber: raw.customer_number || raw.customerNumber ? String(raw.customer_number ?? raw.customerNumber) : undefined,
    firstName: String(raw.first_name ?? raw.firstName ?? ''),
    lastName: String(raw.last_name ?? raw.lastName ?? ''),
    email: String(raw.email ?? ''),
    phone: raw.phone ? String(raw.phone) : undefined,
  }
}

function mapInvoice(raw: Record<string, unknown>): Invoice {
  const camel = toCamelCase(raw) as Record<string, unknown>
  return {
    orderId: String(camel.orderId ?? ''),
    orderNumber: String(camel.orderNumber ?? ''),
    invoiceNumber: camel.invoiceNumber ? String(camel.invoiceNumber) : undefined,
    orderType: String(camel.orderType ?? 'product'),
    salesChannel: String(camel.salesChannel ?? 'pos'),
    customerName: String(camel.customerName ?? 'Walk-in'),
    customerPhone: camel.customerPhone ? String(camel.customerPhone) : undefined,
    description: camel.description ? String(camel.description) : undefined,
    items: Array.isArray(camel.items)
      ? (camel.items as Record<string, unknown>[]).map((item) => ({
          orderItemId: item.orderItemId ? String(item.orderItemId) : undefined,
          productName: String(item.productName ?? ''),
          sku: String(item.sku ?? ''),
          hsnCode: item.hsnCode ? String(item.hsnCode) : undefined,
          quantity: Number(item.quantity ?? 0),
          unitPrice: Number(item.unitPrice ?? 0),
          gstPercent: Number(item.gstPercent ?? 0),
          taxAmount: Number(item.taxAmount ?? 0),
          lineTotal: Number(item.lineTotal ?? 0),
        }))
      : [],
    subtotal: Number(camel.subtotal ?? 0),
    discountAmount: Number(camel.discountAmount ?? 0),
    taxAmount: Number(camel.taxAmount ?? 0),
    total: Number(camel.total ?? 0),
    paymentMode: camel.paymentMode ? String(camel.paymentMode) : undefined,
    paymentStatus: String(camel.paymentStatus ?? ''),
    qrReference: camel.qrReference ? String(camel.qrReference) : undefined,
    createdAt: String(camel.createdAt ?? ''),
  }
}

export async function searchProducts(query: string): Promise<ProductSearchHit[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[] | { items?: Record<string, unknown>[] }>>(
      '/admin/billing/products/search',
      { params: { q: query.trim() } },
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to search products')
    }
    const rows = Array.isArray(data.data)
      ? data.data
      : Array.isArray((data.data as { items?: Record<string, unknown>[] } | null)?.items)
        ? ((data.data as { items: Record<string, unknown>[] }).items)
        : []
    return rows.map(mapProduct)
  } catch (error) {
    throw ApiErrorHandler.toApiError(error)
  }
}

export async function searchCustomers(query: string): Promise<BillingCustomerHit[]> {
  try {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>(
      '/admin/billing/customers/search',
      { params: { q: query.trim() } },
    )
    if (!data.success) {
      throw new Error(data.message || 'Failed to search customers')
    }
    const rows = Array.isArray(data.data) ? data.data : []
    return rows.map(mapCustomer)
  } catch (error) {
    throw ApiErrorHandler.toApiError(error)
  }
}

export async function completePosCash(body: {
  customerId?: string
  items: Array<{ productId: string; quantity: number; unitPrice?: number }>
  discountAmount?: number
  notes?: string
}): Promise<Invoice> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>(
      '/admin/billing/pos/sales',
      {
        customer_id: body.customerId || null,
        items: body.items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unitPrice ?? null,
          discount_amount: 0,
        })),
        discount_amount: body.discountAmount ?? 0,
        notes: body.notes ?? null,
      },
    )
    if (!data.success || !data.data) {
      throw new Error(data.message || 'Failed to complete cash sale')
    }
    const orderId = String(data.data.order_id ?? data.data.orderId ?? '')
    return getInvoice(orderId)
  } catch (error) {
    throw ApiErrorHandler.toApiError(error)
  }
}

export async function createPosUpiQr(body: {
  customerId?: string
  items: Array<{ productId: string; quantity: number; unitPrice?: number }>
  discountAmount?: number
  notes?: string
}): Promise<QrPaymentResponse> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>(
      '/admin/billing/pos/upi/qr',
      {
        customer_id: body.customerId || null,
        items: body.items.map((item) => ({
          product_id: item.productId,
          quantity: item.quantity,
          unit_price: item.unitPrice ?? null,
          discount_amount: 0,
        })),
        discount_amount: body.discountAmount ?? 0,
        notes: body.notes ?? null,
      },
    )
    if (!data.success || !data.data) {
      throw new Error(data.message || 'Failed to generate QR')
    }
    const camel = toCamelCase(data.data) as Record<string, unknown>
    return {
      paymentId: String(camel.paymentId ?? ''),
      orderId: String(camel.orderId ?? ''),
      orderNumber: String(camel.orderNumber ?? ''),
      amount: Number(camel.amount ?? 0),
      qrPayload: String(camel.qrPayload ?? ''),
      qrImageUrl: String(camel.qrImageUrl ?? ''),
      razorpayKeyId: camel.razorpayKeyId ? String(camel.razorpayKeyId) : undefined,
      razorpayOrderId: camel.razorpayOrderId ? String(camel.razorpayOrderId) : undefined,
      paymentLinkId: camel.paymentLinkId ? String(camel.paymentLinkId) : undefined,
      paymentLinkUrl: camel.paymentLinkUrl ? String(camel.paymentLinkUrl) : undefined,
    }
  } catch (error) {
    throw ApiErrorHandler.toApiError(error)
  }
}

export async function quickPayment(body: {
  customerId?: string
  description: string
  amount: number
  paymentMode: 'cash' | 'upi'
  notes?: string
}): Promise<Invoice | QrPaymentResponse> {
  try {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/admin/billing/quick', {
      customer_id: body.customerId || null,
      description: body.description,
      amount: body.amount,
      payment_mode: body.paymentMode,
      notes: body.notes ?? null,
    })
    if (!data.success || !data.data) {
      throw new Error(data.message || 'Failed to process payment')
    }
    const raw = data.data
    if (raw.qr_payload || raw.qrPayload || raw.qr_image_url || raw.qrImageUrl) {
      const camel = toCamelCase(raw) as Record<string, unknown>
      return {
        paymentId: String(camel.paymentId ?? ''),
        orderId: String(camel.orderId ?? ''),
        orderNumber: String(camel.orderNumber ?? ''),
        amount: Number(camel.amount ?? 0),
        qrPayload: String(camel.qrPayload ?? ''),
        qrImageUrl: String(camel.qrImageUrl ?? ''),
        razorpayKeyId: camel.razorpayKeyId ? String(camel.razorpayKeyId) : undefined,
        razorpayOrderId: camel.razorpayOrderId ? String(camel.razorpayOrderId) : undefined,
        paymentLinkId: camel.paymentLinkId ? String(camel.paymentLinkId) : undefined,
        paymentLinkUrl: camel.paymentLinkUrl ? String(camel.paymentLinkUrl) : undefined,
      }
    }
    const orderId = String(raw.order_id ?? raw.orderId ?? '')
    return getInvoice(orderId)
  } catch (error) {
    throw ApiErrorHandler.toApiError(error)
  }
}

export async function getPaymentStatus(paymentId: string): Promise<PaymentStatusResponse> {
  const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(
    `/admin/billing/payments/${paymentId}/status`,
  )
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Failed to get payment status')
  }
  const camel = toCamelCase(data.data) as Record<string, unknown>
  const status = String(camel.status ?? 'pending')
  return {
    paymentId: String(camel.paymentId ?? paymentId),
    orderId: String(camel.orderId ?? ''),
    status,
    amount: Number(camel.amount ?? 0),
    paidAt: camel.paidAt ? String(camel.paidAt) : undefined,
    invoiceNumber: camel.invoiceNumber ? String(camel.invoiceNumber) : undefined,
  }
}

export async function cancelPayment(paymentId: string): Promise<void> {
  const { data } = await apiClient.post<ApiEnvelope<unknown>>(
    `/admin/billing/payments/${paymentId}/cancel`,
  )
  if (!data.success) {
    throw new Error(data.message || 'Failed to cancel payment')
  }
}

export async function listHistory(
  filters: HistoryFilters = {},
): Promise<{ rows: HistoryRow[]; total: number; page: number; pageSize: number }> {
  const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/admin/billing/history', {
    params: {
      page: filters.page ?? 1,
      page_size: filters.limit ?? filters.pageSize ?? 50,
      channel: filters.channel || undefined,
      payment_mode: filters.paymentMode || undefined,
      status: filters.status || undefined,
      search: filters.search || undefined,
      date_from: filters.dateFrom || undefined,
      date_to: filters.dateTo || undefined,
    },
  })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Failed to load history')
  }
  const camel = toCamelCase(data.data) as Record<string, unknown>
  const items = Array.isArray(camel.items) ? (camel.items as Record<string, unknown>[]) : []
  return {
    rows: items.map((row) => ({
      orderId: String(row.orderId ?? ''),
      invoiceNumber: row.invoiceNumber ? String(row.invoiceNumber) : undefined,
      orderNumber: String(row.orderNumber ?? ''),
      customerName: String(row.customerName ?? ''),
      customerPhone: row.customerPhone ? String(row.customerPhone) : undefined,
      createdAt: String(row.createdAt ?? ''),
      paymentMode: row.paymentMode ? String(row.paymentMode) : undefined,
      amount: Number(row.amount ?? 0),
      channel: String(row.channel ?? 'online'),
      orderStatus: String(row.orderStatus ?? ''),
      paymentStatus: String(row.paymentStatus ?? ''),
    })),
    total: Number(camel.total ?? 0),
    page: Number(camel.page ?? 1),
    pageSize: Number(camel.pageSize ?? 50),
  }
}

export async function getInvoice(orderId: string): Promise<Invoice> {
  const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(
    `/admin/billing/invoices/${orderId}`,
  )
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Failed to load invoice')
  }
  return mapInvoice(data.data)
}

export async function createReturn(body: {
  orderId: string
  reason: string
  refundMethod: 'cash' | 'original'
  items?: Array<{ orderItemId: string; quantity: number }>
  amount?: number
}): Promise<SalesReturn> {
  const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/admin/billing/returns', {
    order_id: body.orderId,
    reason: body.reason,
    refund_method: body.refundMethod,
    items: body.items?.map((item) => ({
      order_item_id: item.orderItemId,
      quantity: item.quantity,
    })),
    amount: body.amount ?? null,
  })
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Failed to create return')
  }
  const camel = toCamelCase(data.data) as Record<string, unknown>
  return {
    id: String(camel.salesReturnId ?? camel.id ?? ''),
    orderId: String(camel.orderId ?? body.orderId),
    amount: Number(camel.refundAmount ?? camel.amount ?? 0),
    status: String(camel.status ?? ''),
    reason: body.reason,
  }
}

export async function listReturns(): Promise<SalesReturn[]> {
  const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/admin/billing/returns')
  if (!data.success || !data.data) {
    throw new Error(data.message || 'Failed to load returns')
  }
  return data.data.map((row) => {
    const camel = toCamelCase(row) as Record<string, unknown>
    return {
      id: String(camel.id ?? ''),
      orderId: String(camel.orderId ?? ''),
      amount: Number(camel.amount ?? 0),
      status: String(camel.status ?? ''),
      reason: camel.reason ? String(camel.reason) : undefined,
      createdAt: camel.createdAt ? String(camel.createdAt) : undefined,
    }
  })
}
