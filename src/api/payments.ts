import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import type { ApiEnvelope } from './types'
import { mapOrder, type Order } from './orders'

export interface CreatePaymentOrderResponse {
  key: string
  amount: number
  currency: string
  orderId: string
  internalOrderId: string
  paymentId: string
  customer: {
    name: string
    email: string
    phone?: string
  }
}

export interface VerifyPaymentResult {
  order: Order
  payment: Record<string, unknown>
  alreadyCaptured: boolean
}

export const paymentsApi = {
  async createOrder(body: {
    shipping_address_id: string
    billing_address_id?: string
    notes?: string
    coupon_code?: string
    idempotency_key?: string
  }): Promise<CreatePaymentOrderResponse> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/payments/create-order', body)
    if (!data.success || !data.data) {
      throw ApiErrorHandler.toApiError(new Error(data.message || 'Failed to create payment order'))
    }
    const raw = data.data
    const customer = (raw.customer as Record<string, unknown>) || {}
    return {
      key: String(raw.key ?? ''),
      amount: Number(raw.amount ?? 0),
      currency: String(raw.currency ?? 'INR'),
      orderId: String(raw.order_id ?? ''),
      internalOrderId: String(raw.internal_order_id ?? ''),
      paymentId: String(raw.payment_id ?? ''),
      customer: {
        name: String(customer.name ?? ''),
        email: String(customer.email ?? ''),
        phone: customer.phone ? String(customer.phone) : undefined,
      },
    }
  },

  async verify(body: {
    razorpay_payment_id: string
    razorpay_order_id: string
    razorpay_signature: string
    payment_id?: string
  }): Promise<VerifyPaymentResult> {
    const { data } = await apiClient.post<ApiEnvelope<Record<string, unknown>>>('/payments/verify', body)
    if (!data.success || !data.data) {
      throw ApiErrorHandler.toApiError(new Error(data.message || 'Payment verification failed'))
    }
    const raw = data.data
    return {
      order: mapOrder((raw.order as Record<string, unknown>) || {}),
      payment: (raw.payment as Record<string, unknown>) || {},
      alreadyCaptured: Boolean(raw.already_captured),
    }
  },
}
