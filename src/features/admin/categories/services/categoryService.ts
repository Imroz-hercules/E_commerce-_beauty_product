import { catalogApi, type BackendCategory } from '@/api/catalog'
import type { AdminCategory, AdminEntityStatus } from '@/features/admin/shared/types'

function mapStatus(isActive?: boolean): AdminEntityStatus {
  return isActive === false ? 'inactive' : 'active'
}

function mapCategory(raw: BackendCategory): AdminCategory {
  return {
    id: raw.id,
    name: raw.name,
    slug: raw.slug,
    parentId: raw.parent_id ?? null,
    description: raw.description ?? '',
    image: raw.image_url ?? '',
    icon: raw.icon ?? '',
    status: mapStatus(raw.is_active),
    seoTitle: raw.seo_title ?? '',
    seoDescription: raw.seo_description ?? '',
    productCount: raw.product_count ?? 0,
    createdAt: raw.created_at ?? '',
  }
}

export const categoryService = {
  async list(): Promise<AdminCategory[]> {
    const result = await catalogApi.listCategories({ page_size: 100 })
    return (result.raw as BackendCategory[]).map(mapCategory)
  },

  async create(input: Partial<AdminCategory> & { name: string }) {
    const result = await catalogApi.createCategory({
      name: input.name,
      slug: input.slug,
      description: input.description,
      image_url: input.image,
      icon: input.icon,
      parent_id: input.parentId,
      seo_title: input.seoTitle,
      seo_description: input.seoDescription,
      is_active: input.status !== 'inactive',
    })
    return mapCategory(result.raw as BackendCategory)
  },

  async update(id: string, patch: Partial<AdminCategory>) {
    const result = await catalogApi.updateCategory(id, {
      name: patch.name,
      slug: patch.slug,
      description: patch.description,
      image_url: patch.image,
      icon: patch.icon,
      parent_id: patch.parentId,
      seo_title: patch.seoTitle,
      seo_description: patch.seoDescription,
      is_active: patch.status != null ? patch.status !== 'inactive' : undefined,
    })
    return mapCategory(result.raw as BackendCategory)
  },

  async remove(id: string) {
    await catalogApi.deleteCategory(id)
  },

  async removeMany(ids: string[]) {
    await Promise.all(ids.map((id) => catalogApi.deleteCategory(id)))
  },
}
