export const QUERY_KEYS = {
  auth: {
    me: ['auth', 'me'] as const,
  },
  catalog: {
    products: (params?: unknown) => ['catalog', 'products', params] as const,
    product: (idOrSlug: string) => ['catalog', 'product', idOrSlug] as const,
    related: (productId: string) => ['catalog', 'related', productId] as const,
    categories: (params?: unknown) => ['catalog', 'categories', params] as const,
    category: (id: string) => ['catalog', 'category', id] as const,
    brands: (params?: unknown) => ['catalog', 'brands', params] as const,
    brand: (id: string) => ['catalog', 'brand', id] as const,
    shop: (params?: unknown) => ['catalog', 'shop', params] as const,
    search: (params?: unknown) => ['catalog', 'search', params] as const,
    homeFeatured: ['catalog', 'home', 'featured'] as const,
    homeBestsellers: ['catalog', 'home', 'bestsellers'] as const,
    homeTrending: ['catalog', 'home', 'trending'] as const,
    homeNewArrivals: ['catalog', 'home', 'new-arrivals'] as const,
  },
  customer: {
    me: ['customer', 'me'] as const,
    dashboard: ['customer', 'dashboard'] as const,
    addresses: ['customer', 'addresses'] as const,
    wishlist: ['customer', 'wishlist'] as const,
    cart: ['customer', 'cart'] as const,
    cartSummary: ['customer', 'cart', 'summary'] as const,
  },
  orders: {
    list: (params?: unknown) => ['orders', params] as const,
    detail: (id: string) => ['orders', id] as const,
    timeline: (id: string) => ['orders', id, 'timeline'] as const,
  },
  reviews: {
    product: (productId: string) => ['reviews', 'product', productId] as const,
  },
  inventory: {
    list: (params?: unknown) => ['inventory', params] as const,
    lowStock: ['inventory', 'low-stock'] as const,
    history: (params?: unknown) => ['inventory', 'history', params] as const,
    detail: (productId: string) => ['inventory', productId] as const,
  },
  marketing: {
    coupons: (params?: unknown) => ['marketing', 'coupons', params] as const,
    banners: (admin?: boolean) => ['marketing', 'banners', { admin }] as const,
    reviews: (params?: unknown) => ['marketing', 'reviews', params] as const,
  },
  reports: {
    dashboard: (params?: unknown) => ['reports', 'dashboard', params] as const,
    sales: (params?: unknown) => ['reports', 'sales', params] as const,
    orders: (params?: unknown) => ['reports', 'orders', params] as const,
    customers: (params?: unknown) => ['reports', 'customers', params] as const,
    products: (params?: unknown) => ['reports', 'products', params] as const,
    inventory: (params?: unknown) => ['reports', 'inventory', params] as const,
    revenue: (params?: unknown) => ['reports', 'revenue', params] as const,
  },
  settings: {
    all: ['settings'] as const,
    group: (group: string) => ['settings', group] as const,
  },
  analytics: {
    dashboard: (params?: unknown) => ['analytics', 'dashboard', params] as const,
  },
  notifications: {
    list: (params?: unknown) => ['notifications', params] as const,
    unreadCount: ['notifications', 'unread-count'] as const,
  },
} as const
