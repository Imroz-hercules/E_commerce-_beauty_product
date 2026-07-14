import { apiClient } from '@/api/client'
import type { ApiEnvelope } from '@/api/types'
import type { AdminCustomer, CustomerStatus } from '@/features/admin/shared/types'

function mapCustomer(raw: Record<string, unknown>): AdminCustomer {
  return {
    id: String(raw.id),
    firstName: String(raw.first_name ?? ''),
    lastName: String(raw.last_name ?? ''),
    email: String(raw.email ?? ''),
    mobile: String(raw.phone ?? ''),
    status: (String(raw.status ?? 'active') as CustomerStatus) || 'active',
    totalOrders: Number(raw.total_orders ?? 0),
    lifetimeSpend: Number(raw.lifetime_spend ?? 0),
    joinedDate: String(raw.created_at ?? ''),
    lastLogin: String(raw.last_login_at ?? raw.updated_at ?? ''),
    avatar: String(raw.avatar_url ?? ''),
    city: '',
  }
}

export const customerService = {
  async list(): Promise<AdminCustomer[]> {
    // Prefer reports/customers if dedicated admin customers list isn't available
    try {
      const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/reports/customers')
      const payload = data.data
      if (Array.isArray(payload)) return payload.map(mapCustomer)
      const nested = (payload as { customers?: Record<string, unknown>[] } | null)?.customers
      if (Array.isArray(nested)) return nested.map(mapCustomer)
    } catch {
      // fall through
    }
    return []
  },

  async getById(id: string): Promise<AdminCustomer | null> {
    const items = await this.list()
    return items.find((item) => item.id === id) ?? null
  },
}
