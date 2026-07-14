import { catalogApi, type BackendBrand } from '@/api/catalog'
import type { AdminBrand, AdminEntityStatus } from '@/features/admin/shared/types'

function mapStatus(isActive?: boolean): AdminEntityStatus {
  return isActive === false ? 'inactive' : 'active'
}

function mapBrand(raw: BackendBrand): AdminBrand {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    logo: raw.logo_url ?? '',
    description: raw.description ?? '',
    status: mapStatus(raw.is_active),
    productCount: raw.product_count ?? 0,
    createdAt: raw.created_at ?? '',
  }
}

export const brandService = {
  async list(): Promise<AdminBrand[]> {
    const result = await catalogApi.listBrands({ page_size: 100 })
    return (result.raw as BackendBrand[]).map(mapBrand)
  },

  async create(input: Partial<AdminBrand> & { name: string }) {
    const result = await catalogApi.createBrand({
      name: input.name,
      slug: input.slug,
      description: input.description,
      logo_url: input.logo,
      is_active: input.status !== 'inactive',
    })
    return mapBrand(result.raw as BackendBrand)
  },

  async update(id: string, patch: Partial<AdminBrand>) {
    const result = await catalogApi.updateBrand(id, {
      name: patch.name,
      slug: patch.slug,
      description: patch.description,
      logo_url: patch.logo,
      is_active: patch.status != null ? patch.status !== 'inactive' : undefined,
    })
    return mapBrand(result.raw as BackendBrand)
  },

  async remove(id: string) {
    await catalogApi.deleteBrand(id)
  },

  async removeMany(ids: string[]) {
    await Promise.all(ids.map((id) => catalogApi.deleteBrand(id)))
  },
}
