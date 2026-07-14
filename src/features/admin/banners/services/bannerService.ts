import { marketingApi } from '@/api/marketing'
import type { AdminBanner, AdminEntityStatus, BannerType } from '@/features/admin/shared/types'

export const BANNER_TYPES: BannerType[] = ['homepage', 'category', 'popup', 'offer']

function mapBanner(item: Awaited<ReturnType<typeof marketingApi.listBanners>>['items'][number]): AdminBanner {
  return {
    id: item.id,
    title: item.title,
    type: (item.bannerType as BannerType) || 'homepage',
    image: item.imageUrl,
    href: item.href,
    status: (item.isActive ? 'active' : 'inactive') as AdminEntityStatus,
    sortOrder: item.sortOrder,
    startsAt: item.startsAt ?? '',
    endsAt: item.endsAt ?? '',
  }
}

export const bannerService = {
  async list(): Promise<AdminBanner[]> {
    const result = await marketingApi.listBanners(true)
    return result.items.map(mapBanner)
  },

  async create(input: Partial<AdminBanner> & { title: string }) {
    const created = await marketingApi.createBanner({
      title: input.title,
      image_url: input.image,
      href: input.href,
      banner_type: input.type ?? 'homepage',
      sort_order: input.sortOrder ?? 0,
      starts_at: input.startsAt || undefined,
      ends_at: input.endsAt || undefined,
      is_active: input.status !== 'inactive',
    })
    return mapBanner(created)
  },

  async update(id: string, patch: Partial<AdminBanner>) {
    const updated = await marketingApi.updateBanner(id, {
      title: patch.title,
      image_url: patch.image,
      href: patch.href,
      banner_type: patch.type,
      sort_order: patch.sortOrder,
      starts_at: patch.startsAt,
      ends_at: patch.endsAt,
      is_active: patch.status != null ? patch.status !== 'inactive' : undefined,
    })
    return mapBanner(updated)
  },

  async remove(id: string) {
    await marketingApi.deleteBanner(id)
  },
}
