import { marketingApi } from '@/api/marketing'
import type { AdminCoupon, AdminEntityStatus } from '@/features/admin/shared/types'

function mapCoupon(item: Awaited<ReturnType<typeof marketingApi.listCoupons>>['items'][number]): AdminCoupon {
  const raw = item.raw
  const type = String(raw.discount_type ?? item.type)
  return {
    id: item.id,
    code: item.code,
    type: type.includes('fixed') || type === 'fixed' ? 'fixed' : 'percent',
    value: item.value,
    usageLimit: item.usageLimit ?? 0,
    usageCount: item.usageCount ?? 0,
    minOrder: item.minOrder ?? 0,
    status: (item.isActive === false ? 'inactive' : 'active') as AdminEntityStatus,
    startsAt: item.startsAt ?? '',
    expiresAt: item.expiresAt ?? '',
    description: item.description ?? '',
  }
}

export const couponService = {
  async list(): Promise<AdminCoupon[]> {
    const result = await marketingApi.listCoupons({ page_size: 100 })
    return result.items.map(mapCoupon)
  },

  async create(input: Partial<AdminCoupon> & { code: string }) {
    const created = await marketingApi.createCoupon({
      code: input.code,
      discount_type: input.type === 'fixed' ? 'fixed' : 'percent',
      discount_value: input.value,
      usage_limit: input.usageLimit,
      min_order: input.minOrder,
      description: input.description,
      starts_at: input.startsAt || undefined,
      expires_at: input.expiresAt || undefined,
      is_active: input.status !== 'inactive',
    })
    return mapCoupon(created)
  },

  async update(id: string, patch: Partial<AdminCoupon>) {
    const updated = await marketingApi.updateCoupon(id, {
      code: patch.code,
      discount_type: patch.type === 'fixed' ? 'fixed' : patch.type === 'percent' ? 'percent' : undefined,
      discount_value: patch.value,
      usage_limit: patch.usageLimit,
      min_order: patch.minOrder,
      description: patch.description,
      starts_at: patch.startsAt,
      expires_at: patch.expiresAt,
      is_active: patch.status != null ? patch.status !== 'inactive' : undefined,
    })
    return mapCoupon(updated)
  },

  async remove(id: string) {
    await marketingApi.deleteCoupon(id)
  },
}
