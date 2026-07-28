export type PaymentMode = 'CASH' | 'UPI'
export type SalesChannelFilter = 'pos' | 'quick' | 'online' | ''

export interface CartLine {
  productId: string
  productName: string
  sku?: string
  price: number
  gstPercent: number
  hsnCode?: string
  quantity: number
}

export interface ProductSearchHit {
  id: string
  name: string
  sku?: string
  price: number
  gstPercent: number
  hsnCode?: string
  barcode?: string
  imageUrl?: string
  stock: number
}

export interface QrPaymentResponse {
  paymentId: string
  orderId: string
  orderNumber: string
  amount: number
  qrPayload: string
  qrImageUrl: string
  razorpayKeyId?: string
  razorpayOrderId?: string
  paymentLinkId?: string
  paymentLinkUrl?: string
}

export interface PaymentStatusResponse {
  paymentId: string
  orderId: string
  status: string
  amount: number
  paidAt?: string
  invoiceNumber?: string
}

export interface HistoryRow {
  orderId: string
  invoiceNumber?: string
  orderNumber: string
  customerName: string
  customerPhone?: string
  createdAt: string
  paymentMode?: string
  amount: number
  channel: string
  orderStatus: string
  paymentStatus: string
}

export interface HistoryFilters {
  channel?: string
  paymentMode?: string
  status?: string
  search?: string
  dateFrom?: string
  dateTo?: string
  page?: number
  limit?: number
  pageSize?: number
}

export interface InvoiceLine {
  orderItemId?: string
  productName: string
  sku: string
  hsnCode?: string
  quantity: number
  unitPrice: number
  gstPercent: number
  taxAmount: number
  lineTotal: number
}

export interface Invoice {
  orderId: string
  orderNumber: string
  invoiceNumber?: string
  orderType: string
  salesChannel: string
  customerName: string
  customerPhone?: string
  description?: string
  items: InvoiceLine[]
  subtotal: number
  discountAmount: number
  taxAmount: number
  total: number
  paymentMode?: string
  paymentStatus: string
  qrReference?: string
  createdAt: string
}

export interface SalesReturn {
  id: string
  orderId: string
  amount: number
  status: string
  reason?: string
  createdAt?: string
}

export function isPaymentSuccess(status: string): boolean {
  return status === 'captured' || status === 'paid'
}

export function isPaymentTerminal(status: string): boolean {
  return (
    isPaymentSuccess(status) ||
    status === 'failed' ||
    status === 'cancelled' ||
    status === 'refunded'
  )
}
