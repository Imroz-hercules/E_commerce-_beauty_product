import { inventoryApi } from '@/api/inventory'
import type { InventoryRow, StockHistoryEntry } from '@/features/admin/shared/types'

function stockStatus(available: number, threshold: number): InventoryRow['status'] {
  if (available <= 0) return 'out_of_stock'
  if (available <= threshold) return 'low_stock'
  return 'in_stock'
}

export const inventoryService = {
  async list(): Promise<InventoryRow[]> {
    const result = await inventoryApi.list({ page_size: 100 })
    return result.items.map((item) => ({
      id: item.id,
      productId: item.productId,
      productName: item.productName ?? item.productId,
      sku: item.sku ?? '',
      stock: item.stock,
      reserved: item.reserved,
      available: item.available,
      lowStockThreshold: item.lowStockThreshold,
      status: stockStatus(item.available, item.lowStockThreshold),
      updatedAt: item.updatedAt ?? '',
    }))
  },

  async listHistory(): Promise<StockHistoryEntry[]> {
    return this.history()
  },

  async history(): Promise<StockHistoryEntry[]> {
    const result = await inventoryApi.history({ page_size: 50 })
    return result.items.map((raw) => ({
      id: String(raw.id ?? crypto.randomUUID()),
      productId: String(raw.product_id ?? ''),
      productName: String(raw.product_name ?? ''),
      delta: Number(raw.quantity_delta ?? raw.delta ?? 0),
      reason: String(raw.reason ?? raw.note ?? ''),
      createdAt: String(raw.created_at ?? ''),
      createdBy: String(raw.created_by ?? 'system'),
    }))
  },

  async adjustStock(productId: string, delta: number, reason: string) {
    return this.adjust(productId, delta, reason)
  },

  async adjust(productId: string, delta: number, reason: string) {
    await inventoryApi.adjust(productId, {
      quantity_delta: delta,
      reason,
      adjustment_type: 'adjustment',
    })
  },

  async remove(productId: string) {
    await inventoryApi.remove(productId)
  },

  async removeMany(productIds: string[]) {
    return inventoryApi.removeMany(productIds)
  },

  async removeHistory(historyId: string) {
    await inventoryApi.removeHistory(historyId)
  },

  async removeHistoryMany(historyIds: string[]) {
    return inventoryApi.removeHistoryMany(historyIds)
  },
}
