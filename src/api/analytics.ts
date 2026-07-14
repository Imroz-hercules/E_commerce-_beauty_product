import { apiClient } from './client'
import type { ApiEnvelope } from './types'

export type AnalyticsParams = {
  date_from?: string
  date_to?: string
}

export const analyticsApi = {
  async dashboard(params?: AnalyticsParams) {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/analytics/dashboard', {
      params,
    })
    return data.data ?? {}
  },

  async sales(params?: AnalyticsParams) {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/analytics/sales', {
      params,
    })
    return data.data ?? {}
  },

  async inventory() {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/analytics/inventory')
    return data.data ?? {}
  },

  async customers(params?: AnalyticsParams) {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>('/analytics/customers', {
      params,
    })
    return data.data ?? {}
  },
}
