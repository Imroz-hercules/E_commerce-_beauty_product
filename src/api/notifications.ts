import { apiClient } from './client'
import { mapPagination, type ApiEnvelope, type BackendPagination, type PaginatedResult } from './types'

export interface Notification {
  id: string
  type: string
  title: string
  body: string
  isRead: boolean
  createdAt: string
  raw: Record<string, unknown>
}

function mapNotification(raw: Record<string, unknown>): Notification {
  return {
    id: String(raw.id),
    type: String(raw.type ?? ''),
    title: String(raw.title ?? ''),
    body: String(raw.body ?? ''),
    isRead: Boolean(raw.is_read),
    createdAt: String(raw.created_at ?? ''),
    raw,
  }
}

export const notificationsApi = {
  async list(params?: {
    page?: number
    page_size?: number
    unread_only?: boolean
  }): Promise<PaginatedResult<Notification>> {
    const { data } = await apiClient.get<
      ApiEnvelope<Record<string, unknown>[]> & { pagination?: BackendPagination | null }
    >('/notifications', { params })
    return {
      items: (data.data ?? []).map(mapNotification),
      pagination: mapPagination(data.pagination),
      message: data.message || '',
    }
  },

  async unreadCount(): Promise<number> {
    const { data } = await apiClient.get<ApiEnvelope<{ count: number }>>('/notifications/unread-count')
    return data.data?.count ?? 0
  },

  async markRead(id: string): Promise<Notification> {
    const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(
      `/notifications/${id}/read`,
    )
    return mapNotification(data.data ?? {})
  },
}
