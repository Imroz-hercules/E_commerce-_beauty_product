import { apiClient } from '@/api/client'
import type { ApiEnvelope } from '@/api/types'
import type { AdminReview, ReviewModerationStatus } from '@/features/admin/shared/types'

function mapReview(raw: Record<string, unknown>): AdminReview {
  return {
    id: String(raw.id),
    productId: String(raw.product_id ?? ''),
    productName: String(raw.product_name ?? 'Product'),
    customerName: String(raw.customer_name ?? 'Customer'),
    rating: Number(raw.rating ?? 0),
    title: String(raw.title ?? ''),
    body: String(raw.body ?? ''),
    status: (String(raw.status ?? 'pending') as ReviewModerationStatus) || 'pending',
    reply: String(raw.reply ?? ''),
    createdAt: String(raw.created_at ?? ''),
  }
}

export const reviewService = {
  async list(): Promise<AdminReview[]> {
    try {
      const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/reviews/product/__all__')
      return (data.data ?? []).map(mapReview)
    } catch {
      return []
    }
  },

  async setStatus(id: string, status: ReviewModerationStatus) {
    if (status === 'approved') await this.approve(id)
    else if (status === 'rejected') await this.reject(id)
    else await apiClient.put(`/reviews/${id}`, { status })
  },

  async approve(id: string) {
    await apiClient.put(`/reviews/${id}`, { status: 'approved' })
  },

  async reject(id: string) {
    await apiClient.put(`/reviews/${id}`, { status: 'rejected' })
  },

  async remove(id: string) {
    await apiClient.delete(`/reviews/${id}`)
  },

  async setReply(id: string, reply: string) {
    return this.reply(id, reply)
  },

  async reply(id: string, reply: string) {
    await apiClient.put(`/reviews/${id}`, { reply })
  },
}
