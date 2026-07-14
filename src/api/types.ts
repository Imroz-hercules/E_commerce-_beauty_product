export interface PaginationMeta {
  page: number
  pageSize: number
  total: number
  totalPages: number
  hasNext: boolean
  hasPrevious: boolean
}

export interface ApiEnvelope<T = unknown> {
  success: boolean
  message: string
  data: T
  pagination?: PaginationMeta | null
  meta?: Record<string, unknown> | null
  errors?: unknown[]
}

/** Raw snake_case pagination from backend */
export interface BackendPagination {
  page: number
  page_size: number
  total: number
  total_pages: number
  has_next: boolean
  has_previous: boolean
}

export function mapPagination(raw?: BackendPagination | null): PaginationMeta | null {
  if (!raw) return null
  return {
    page: raw.page,
    pageSize: raw.page_size,
    total: raw.total,
    totalPages: raw.total_pages,
    hasNext: raw.has_next,
    hasPrevious: raw.has_previous,
  }
}

export interface PaginatedResult<T> {
  items: T[]
  pagination: PaginationMeta | null
  message: string
}
