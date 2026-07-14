import { apiClient } from './client'
import type { ApiEnvelope } from './types'

export type ReportParams = {
  date_from?: string
  date_to?: string
  export?: 'csv' | 'xlsx' | 'pdf'
}

async function getReport(path: string, params?: ReportParams) {
  const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(path, { params })
  return data.data ?? {}
}

export const reportsApi = {
  dashboard: (params?: ReportParams) => getReport('/reports/dashboard', params),
  sales: (params?: ReportParams) => getReport('/reports/sales', params),
  orders: (params?: ReportParams) => getReport('/reports/orders', params),
  customers: (params?: ReportParams) => getReport('/reports/customers', params),
  products: (params?: ReportParams) => getReport('/reports/products', params),
  inventory: (params?: ReportParams) => getReport('/reports/inventory', params),
  revenue: (params?: ReportParams) => getReport('/reports/revenue', params),
}
