import { useQuery } from '@tanstack/react-query'
import { catalogApi, mapReview, type ProductListParams } from '@/api/catalog'
import { marketingApi } from '@/api/marketing'
import { QUERY_KEYS } from '@/api/queryKeys'

const HOME_STALE_MS = 5 * 60_000

export function useProducts(params?: ProductListParams) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.products(params),
    queryFn: () => catalogApi.listProducts(params),
  })
}

export function useShopProducts(
  params?: ProductListParams,
  options?: { enabled?: boolean },
) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.shop(params),
    queryFn: () => catalogApi.shop(params),
    enabled: options?.enabled ?? true,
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
    staleTime: HOME_STALE_MS,
  })
}

export function useBrands(params?: { page?: number; page_size?: number; active_only?: boolean }) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.brands(params),
    queryFn: () => catalogApi.listBrands(params),
    staleTime: HOME_STALE_MS,
  })
}

export function useHomeFeatured(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeFeatured,
    queryFn: () => catalogApi.homeFeatured(limit),
    staleTime: HOME_STALE_MS,
  })
}

export function useHomeBestsellers(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeBestsellers,
    queryFn: () => catalogApi.homeBestsellers(limit),
    staleTime: HOME_STALE_MS,
  })
}

export function useHomeTrending(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeTrending,
    queryFn: () => catalogApi.homeTrending(limit),
    staleTime: HOME_STALE_MS,
  })
}

export function useHomeNewArrivals(limit = 8) {
  return useQuery({
    queryKey: QUERY_KEYS.catalog.homeNewArrivals,
    queryFn: () => catalogApi.homeNewArrivals(limit),
    staleTime: HOME_STALE_MS,
  })
}

export function useHomeBanners() {
  return useQuery({
    queryKey: QUERY_KEYS.marketing.banners(false),
    queryFn: async () => {
      const banners = await catalogApi.listBanners()
      return banners
    },
    staleTime: HOME_STALE_MS,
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
