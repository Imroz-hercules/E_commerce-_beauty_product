import { useMemo, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { useQuery } from '@tanstack/react-query'
import { catalogApi, type ProductListParams } from '@/api/catalog'
import { QUERY_KEYS } from '@/api/queryKeys'
import type { ProductFilterState, ProductSortOption } from '@/types'
import { DEFAULT_FILTER_STATE } from '@/utils/product'

const PAGE_SIZE = 12

interface UseProductCatalogOptions {
  lockedCategory?: string
  lockedBrand?: string
  initialQuery?: string
}

function mapSort(sort: ProductSortOption): { sort?: string; direction?: string } {
  switch (sort) {
    case 'price-asc':
      return { sort: 'price', direction: 'asc' }
    case 'price-desc':
      return { sort: 'price', direction: 'desc' }
    case 'best-selling':
      return { sort: 'best_seller', direction: 'desc' }
    case 'rating':
      return { sort: 'rating', direction: 'desc' }
    case 'newest':
    case 'newest-first':
    default:
      return { sort: 'created_at', direction: 'desc' }
  }
}

export function useProductCatalog(options: UseProductCatalogOptions = {}) {
  const [searchParams, setSearchParams] = useSearchParams()
  const [filtersOpen, setFiltersOpen] = useState(false)

  const [filters, setFilters] = useState<ProductFilterState>(() => ({
    ...DEFAULT_FILTER_STATE,
    minPrice: 0,
    maxPrice: 100000,
    query: options.initialQuery ?? searchParams.get('q') ?? '',
    categories: options.lockedCategory
      ? [options.lockedCategory]
      : searchParams.get('category')
        ? [searchParams.get('category') as string]
        : [],
    brands: options.lockedBrand
      ? [options.lockedBrand]
      : searchParams.get('brand')
        ? [searchParams.get('brand') as string]
        : [],
  }))

  const [sort, setSort] = useState<ProductSortOption>(
    (searchParams.get('sort') as ProductSortOption) || 'newest',
  )
  const [page, setPage] = useState(Number(searchParams.get('page') || 1))

  const sortParams = mapSort(sort)
  const apiParams: ProductListParams = {
    page,
    page_size: PAGE_SIZE,
    search: filters.query || undefined,
    category: options.lockedCategory || filters.categories[0] || undefined,
    brand: options.lockedBrand || filters.brands[0] || undefined,
    min_price: filters.minPrice > 0 ? filters.minPrice : undefined,
    max_price: filters.maxPrice < 100000 ? filters.maxPrice : undefined,
    in_stock: filters.inStockOnly || undefined,
    min_rating: filters.minRating > 0 ? filters.minRating : undefined,
    new_arrival: filters.newArrival || undefined,
    best_seller: filters.bestSeller || undefined,
    min_discount: filters.onSale ? 1 : undefined,
    ...sortParams,
  }

  const productsQuery = useQuery({
    queryKey: QUERY_KEYS.catalog.shop(apiParams),
    queryFn: () => catalogApi.shop(apiParams),
  })

  const categoriesQuery = useQuery({
    queryKey: QUERY_KEYS.catalog.categories({ page_size: 100, active_only: true }),
    queryFn: () => catalogApi.listCategories({ page_size: 100, active_only: true }),
  })

  const brandsQuery = useQuery({
    queryKey: QUERY_KEYS.catalog.brands({ page_size: 100, active_only: true }),
    queryFn: () => catalogApi.listBrands({ page_size: 100, active_only: true }),
  })

  const pageItems = useMemo(
    () => productsQuery.data?.items ?? [],
    [productsQuery.data?.items],
  )
  const total = productsQuery.data?.pagination?.total ?? pageItems.length
  const totalPages = productsQuery.data?.pagination?.totalPages ?? 1

  const priceBounds = useMemo(() => {
    if (!pageItems.length) return { min: 0, max: 100000 }
    const prices = pageItems.map((p) => p.price)
    return { min: Math.min(...prices, 0), max: Math.max(...prices, 100000) }
  }, [pageItems])

  const syncParams = (
    nextFilters: ProductFilterState,
    nextSort: ProductSortOption,
    nextPage: number,
  ) => {
    const params = new URLSearchParams()
    if (nextFilters.query) params.set('q', nextFilters.query)
    if (!options.lockedCategory && nextFilters.categories[0]) {
      params.set('category', nextFilters.categories[0])
    }
    if (!options.lockedBrand && nextFilters.brands[0]) {
      params.set('brand', nextFilters.brands[0])
    }
    if (nextSort !== 'newest') params.set('sort', nextSort)
    if (nextPage > 1) params.set('page', String(nextPage))
    setSearchParams(params, { replace: true })
  }

  const updateFilters = (next: ProductFilterState) => {
    setFilters(next)
    setPage(1)
    syncParams(next, sort, 1)
  }

  const updateSort = (next: ProductSortOption) => {
    setSort(next)
    setPage(1)
    syncParams(filters, next, 1)
  }

  const updatePage = (next: number) => {
    setPage(next)
    syncParams(filters, sort, next)
  }

  const resetFilters = () => {
    const next = {
      ...DEFAULT_FILTER_STATE,
      minPrice: 0,
      maxPrice: 100000,
      categories: options.lockedCategory ? [options.lockedCategory] : [],
      brands: options.lockedBrand ? [options.lockedBrand] : [],
    }
    setFilters(next)
    setSort('newest')
    setPage(1)
    setSearchParams({}, { replace: true })
  }

  return {
    products: pageItems,
    filters,
    sort,
    page,
    total,
    totalPages,
    pageItems,
    filtersOpen,
    setFiltersOpen,
    updateFilters,
    updateSort,
    updatePage,
    resetFilters,
    priceBounds,
    categoryOptions: (categoriesQuery.data?.items ?? []).map((item) => ({
      label: item.name,
      value: item.slug,
    })),
    brandOptions: (brandsQuery.data?.items ?? []).map((item) => ({
      label: item.name,
      value: item.slug,
    })),
    isLoading: productsQuery.isLoading,
    isError: productsQuery.isError,
  }
}
