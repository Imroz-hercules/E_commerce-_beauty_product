import { apiClient } from './client'
import { ApiErrorHandler } from './errors'
import { mapPagination, type ApiEnvelope, type BackendPagination, type PaginatedResult } from './types'

export interface InventoryItem {
  id: string
  productId: string
  stock: number
  reserved: number
  available: number
  lowStockThreshold: number
  updatedAt?: string
  productName?: string
  sku?: string
}

function mapInventory(raw: Record<string, unknown>): InventoryItem {
  return {
    id: String(raw.id),
    productId: String(raw.product_id ?? ''),
    stock: Number(raw.stock ?? 0),
    reserved: Number(raw.reserved ?? 0),
    available: Number(raw.available ?? 0),
    lowStockThreshold: Number(raw.low_stock_threshold ?? 0),
    updatedAt: raw.updated_at ? String(raw.updated_at) : undefined,
    productName: raw.product_name ? String(raw.product_name) : undefined,
    sku: raw.sku ? String(raw.sku) : undefined,
  }
}

export const inventoryApi = {
  async list(params?: { page?: number; page_size?: number }): Promise<PaginatedResult<InventoryItem>> {
    const { data } = await apiClient.get<
      ApiEnvelope<Record<string, unknown>[]> & { pagination?: BackendPagination | null }
    >('/inventory', { params })
    return {
      items: (data.data ?? []).map(mapInventory),
      pagination: mapPagination(data.pagination),
      message: data.message || '',
    }
  },

  async lowStock(): Promise<InventoryItem[]> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/inventory/low-stock')
    return (data.data ?? []).map(mapInventory)
  },

  async outOfStock(): Promise<InventoryItem[]> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>[]>>('/inventory/out-of-stock')
    return (data.data ?? []).map(mapInventory)
  },

  async getByProduct(productId: string): Promise<InventoryItem> {
    const { data } = await apiClient.get<ApiEnvelope<Record<string, unknown>>>(`/inventory/${productId}`)
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Not found'))
    return mapInventory(data.data)
  },

  async adjust(
    productId: string,
    body: {
      quantity_delta?: number
      new_stock?: number
      adjustment_type?: string
      reason?: string
      note?: string
    },
  ): Promise<InventoryItem> {
    const { data } = await apiClient.patch<ApiEnvelope<Record<string, unknown>>>(
      `/inventory/${productId}/adjust`,
      body,
    )
    if (!data.success || !data.data) throw ApiErrorHandler.toApiError(new Error(data.message || 'Adjust failed'))
    return mapInventory(data.data)
  },

  async history(params?: { product_id?: string; type?: string; page?: number; page_size?: number }) {
    const { data } = await apiClient.get<
      ApiEnvelope<Record<string, unknown>[]> & { pagination?: BackendPagination | null }
    >('/inventory/history', { params })
    return {
      items: data.data ?? [],
      pagination: mapPagination(data.pagination),
    }
  },

  async remove(productId: string): Promise<void> {
    const { data } = await apiClient.delete<ApiEnvelope<null>>(`/inventory/${productId}`)
    if (!data.success) throw ApiErrorHandler.toApiError(new Error(data.message || 'Delete failed'))
  },

  async removeMany(productIds: string[]): Promise<number> {
    const { data } = await apiClient.post<ApiEnvelope<{ deleted?: number }>>('/inventory/bulk-delete', {
      product_ids: productIds,
    })
    if (!data.success) throw ApiErrorHandler.toApiError(new Error(data.message || 'Bulk delete failed'))
    return Number(data.data?.deleted ?? productIds.length)
  },

  async removeHistory(historyId: string): Promise<void> {
    const { data } = await apiClient.delete<ApiEnvelope<null>>(`/inventory/history/${historyId}`)
    if (!data.success) throw ApiErrorHandler.toApiError(new Error(data.message || 'Delete failed'))
  },

  async removeHistoryMany(historyIds: string[]): Promise<number> {
    const { data } = await apiClient.post<ApiEnvelope<{ deleted?: number }>>(
      '/inventory/history/bulk-delete',
      { history_ids: historyIds },
    )
    if (!data.success) throw ApiErrorHandler.toApiError(new Error(data.message || 'Bulk delete failed'))
    return Number(data.data?.deleted ?? historyIds.length)
  },
}
