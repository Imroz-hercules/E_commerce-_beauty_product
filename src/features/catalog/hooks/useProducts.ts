import { useQuery } from '@tanstack/react-query'
import { catalogApi, mapReview, type ProductListParams } from '@/api/catalog'
import { marketingApi } from '@/api/marketing'
import { QUERY_KEYS } from '@/api/queryKeys'

export function useProducts(params?: ProductListParams) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.products(params),
    queryFn: () => catalogApi.listProducts(params),
  })
}

export function useShopProducts(params?: ProductListParams) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.shop(params),
    queryFn: () => catalogApi.shop(params),
  })
}

export function useSearchProducts(params?: ProductListParams) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.search(params),
    queryFn: () => catalogApi.search(params),
    enabled: Boolean(params?.search),
  })
}

export function useProductBySlug(slug: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.product(slug ?? ''),
    queryFn: () => catalogApi.getProductBySlug(slug!),
    enabled: Boolean(slug),
  })
}

export function useRelatedProducts(productId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.related(productId ?? ''),
    queryFn: () => catalogApi.getRelated(productId!),
    enabled: Boolean(productId),
  })
}

export function useCategories(params?: { page?: number; page_size?: number; active_only?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.categories(params),
    queryFn: () => catalogApi.listCategories(params),
  })
}

export function useBrands(params?: { page?: number; page_size?: number; active_only?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.brands(params),
    queryFn: () => catalogApi.listBrands(params),
  })
}

export function useHomeFeatured(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeFeatured,
    queryFn: () => catalogApi.homeFeatured(limit),
  })
}

export function useHomeBestsellers(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeBestsellers,
    queryFn: () => catalogApi.homeBestsellers(limit),
  })
}

export function useHomeTrending(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeTrending,
    queryFn: () => catalogApi.homeTrending(limit),
  })
}

export function useHomeNewArrivals(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeNewArrivals,
    queryFn: () => catalogApi.homeNewArrivals(limit),
  })
}

export function useHomeBanners() {
  return useQuery({
    queryKey: QUERY_KEYS.marketing.banners(false),
    queryFn: async () => {
      const banners = await catalogApi.listBanners()
      return banners
    },
  })
}

export function useProductReviews(productId: string | undefined) {
  return useQuery({
    queryKey: QUERY_KEYS.reviews.product(productId ?? ''),
    queryFn: async () => {
      const raw = await marketingApi.listProductReviews(productId!)
      return raw.map((r) => mapReview(r as unknown as Parameters<typeof mapReview>[0]))
    },
    enabled: Boolean(productId),
  })
}
