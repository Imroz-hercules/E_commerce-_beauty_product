export type ThemeMode = 'light' | 'dark'

export interface ApiError {
  message: string
  statusCode?: number
  errors?: Record<string, string[]>
}

export interface PaginatedResponse<T> {
  data: T[]
  meta: {
    page: number
    pageSize: number
    total: number
    totalPages: number
  }
}

export interface SelectOption {
  label: string
  value: string
  disabled?: boolean
}

export type Status = 'idle' | 'loading' | 'success' | 'error'

export interface NavLinkItem {
  label: string
  href: string
}
