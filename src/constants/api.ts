export const API_ENDPOINTS = {
  AUTH: {
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    LOGOUT: '/auth/logout',
    REFRESH: '/auth/refresh',
    ME: '/auth/me',
  },
  PRODUCTS: {
    LIST: '/products',
    DETAIL: '/products/:id',
    BY_SLUG: '/products/slug/:slug',
  },
  CART: {
    BASE: '/cart',
    ITEMS: '/cart/items',
  },
  ORDERS: {
    LIST: '/orders',
    DETAIL: '/orders/:id',
    CREATE: '/orders',
  },
  WISHLIST: {
    BASE: '/wishlist',
  },
  USERS: {
    PROFILE: '/users/profile',
  },
  ADMIN: {
    DASHBOARD: '/admin/dashboard',
  },
} as const
