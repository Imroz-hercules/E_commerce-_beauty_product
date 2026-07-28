import { apiClient } from '@/api/client'
import { catalogApi, type BackendProduct } from '@/api/catalog'
import type { ApiEnvelope } from '@/api/types'
import type { AdminProduct, ProductStatus } from '@/features/admin/shared/types'

function num(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && !Number.isNaN(value)) return value
  if (typeof value === 'string' && value.trim() !== '') {
    const n = Number(value)
    return Number.isNaN(n) ? fallback : n
  }
  return fallback
}

function mapStatus(status?: string): ProductStatus {
  if (status === 'draft' || status === 'archived' || status === 'active') return status
  if (status === 'inactive') return 'archived'
  return 'draft'
}

export function mapAdminProduct(raw: BackendProduct): AdminProduct {
  const images =
    raw.images?.map((img) => (typeof img === 'string' ? img : img.image_url || img.url || '')).filter(Boolean) ??
    []
  const thumbnail = raw.thumbnail_url || images[0] || ''
  const price = num(raw.price)
  const mrp = num(raw.mrp, price)
  return {
    id: raw.id,
    slug: raw.slug,
    name: raw.name,
    brand: raw.brand?.name ?? '',
    brandId: raw.brand_id ?? raw.brand?.id ?? '',
    category: raw.category?.name ?? '',
    categoryId: raw.category_id ?? raw.category?.id ?? '',
    description: raw.description ?? '',
    shortDescription: raw.short_description ?? '',
    price,
    mrp,
    discount: num(raw.discount_percent),
    gstPercentage: num(raw.gst_percent, 18),
    stock: raw.inventory?.available_quantity ?? raw.inventory?.quantity ?? 0,
    lowStockThreshold: raw.inventory?.low_stock_threshold ?? 10,
    sku: raw.sku ?? '',
    images: images.length ? images : thumbnail ? [thumbnail] : [],
    thumbnail,
    tags: raw.tags ?? [],
    status: mapStatus(raw.status),
    featured: Boolean(raw.is_featured),
    bestSeller: Boolean(raw.is_best_seller),
    newArrival: Boolean(raw.is_new_arrival),
    seoTitle: '',
    seoDescription: '',
    weightGrams: 0,
    createdAt: raw.created_at ?? '',
    updatedAt: raw.updated_at ?? '',
  }
}

function toCreateBody(input: Omit<AdminProduct, 'id' | 'createdAt' | 'updatedAt' | 'slug'> & { slug?: string }) {
  return {
    name: input.name,
    slug: input.slug,
    sku: input.sku,
    short_description: input.shortDescription,
    description: input.description,
    price: input.price,
    mrp: input.mrp,
    discount_percent: input.discount,
    gst_percent: input.gstPercentage,
    thumbnail_url: input.thumbnail,
    tags: input.tags,
    status: input.status,
    is_featured: input.featured,
    is_best_seller: input.bestSeller,
    is_new_arrival: input.newArrival,
    seo_title: input.seoTitle,
    seo_description: input.seoDescription,
    weight_grams: input.weightGrams,
    low_stock_threshold: input.lowStockThreshold,
    initial_stock: input.stock ?? 0,
    category_id: input.categoryId || null,
    brand_id: input.brandId || null,
  }
}

async function syncStock(productId: string, stock: number, lowStockThreshold?: number) {
  await apiClient.patch(`/products/${productId}/stock`, {
    quantity: stock,
    low_stock_threshold: lowStockThreshold,
  })
}

export const productService = {
  async list(): Promise<AdminProduct[]> {
    const { data } = await apiClient.get<ApiEnvelope<BackendProduct[]>>('/products', {
      params: { page_size: 100 },
    })
    return (data.data ?? []).map(mapAdminProduct)
  },

  async getById(id: string): Promise<AdminProduct | null> {
    try {
      const { data } = await apiClient.get<ApiEnvelope<BackendProduct>>(`/products/${id}`)
      if (!data.success || !data.data) return null
      return mapAdminProduct(data.data)
    } catch {
      return null
    }
  },

  async create(input: Omit<AdminProduct, 'id' | 'createdAt' | 'updatedAt' | 'slug'> & { slug?: string }) {
    try {
      const { data } = await apiClient.post<ApiEnvelope<BackendProduct>>('/products', toCreateBody(input))
      if (!data.success || !data.data) throw new Error(data.message || 'Create failed')
      let product = mapAdminProduct(data.data)

      // Ensure stock is applied even if older API ignores initial_stock
      if (typeof input.stock === 'number' && input.stock >= 0) {
        try {
          const { data: stockData } = await apiClient.patch<ApiEnvelope<BackendProduct>>(
            `/products/${product.id}/stock`,
            {
              quantity: input.stock,
              low_stock_threshold: input.lowStockThreshold,
            },
          )
          if (stockData.success && stockData.data) {
            product = mapAdminProduct(stockData.data)
          }
        } catch {
          // keep created product if stock sync fails
        }
      }

      for (const [index, url] of (input.images ?? []).entries()) {
        if (!url || url === input.thumbnail) continue
        try {
          await apiClient.post(`/products/${product.id}/images`, {
            image_url: url,
            display_order: index,
            is_thumbnail: false,
          })
        } catch {
          // ignore image attach failures
        }
      }
      return product
    } catch (error) {
      const message =
        error && typeof error === 'object' && 'response' in error
          ? (error as { response?: { data?: { message?: string } } }).response?.data?.message
          : undefined
      throw new Error(message || (error instanceof Error ? error.message : 'Create failed'))
    }
  },

  async update(id: string, patch: Partial<AdminProduct>) {
    const body: Record<string, unknown> = {}
    if (patch.name != null) body.name = patch.name
    if (patch.slug != null) body.slug = patch.slug
    if (patch.sku != null) body.sku = patch.sku
    if (patch.shortDescription != null) body.short_description = patch.shortDescription
    if (patch.description != null) body.description = patch.description
    if (patch.price != null) body.price = patch.price
    if (patch.mrp != null) body.mrp = patch.mrp
    if (patch.discount != null) body.discount_percent = patch.discount
    if (patch.gstPercentage != null) body.gst_percent = patch.gstPercentage
    if (patch.thumbnail != null) body.thumbnail_url = patch.thumbnail
    if (patch.tags != null) body.tags = patch.tags
    if (patch.status != null) body.status = patch.status
    if (patch.featured != null) body.is_featured = patch.featured
    if (patch.bestSeller != null) body.is_best_seller = patch.bestSeller
    if (patch.newArrival != null) body.is_new_arrival = patch.newArrival
    if (patch.seoTitle != null) body.seo_title = patch.seoTitle
    if (patch.seoDescription != null) body.seo_description = patch.seoDescription
    if (patch.weightGrams != null) body.weight_grams = patch.weightGrams
    if (patch.lowStockThreshold != null) body.low_stock_threshold = patch.lowStockThreshold
    if (patch.categoryId != null) body.category_id = patch.categoryId || null
    if (patch.brandId != null) body.brand_id = patch.brandId || null

    const { data } = await apiClient.put<ApiEnvelope<BackendProduct>>(`/products/${id}`, body)
    if (!data.success || !data.data) throw new Error(data.message || 'Update failed')
    let product = mapAdminProduct(data.data)

    if (typeof patch.stock === 'number' && patch.stock >= 0) {
      try {
        await syncStock(id, patch.stock, patch.lowStockThreshold)
        const refreshed = await this.getById(id)
        if (refreshed) product = refreshed
      } catch {
        // keep product update even if stock sync fails
      }
    }

    return product
  },

  async remove(id: string) {
    await catalogApi.deleteProduct(id)
  },

  async removeMany(ids: string[]) {
    await Promise.all(ids.map((id) => catalogApi.deleteProduct(id)))
  },

  async duplicate(id: string) {
    const source = await this.getById(id)
    if (!source) throw new Error('Product not found')
    return this.create({
      ...source,
      name: `${source.name} (Copy)`,
      sku: `${source.sku}-COPY`,
      status: 'draft',
      featured: false,
    })
  },

  async toggleStatus(id: string, status: ProductStatus) {
    return this.update(id, { status })
  },
}
