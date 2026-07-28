import { APP_NAME } from './app'

export const ROUTES = {
  // Public
  HOME: '/',
  PRODUCTS: '/products',
  PRODUCT_DETAILS: '/product/:slug',
  CATEGORIES: '/categories',
  CATEGORY_DETAILS: '/category/:slug',
  BRAND_DETAILS: '/brand/:slug',
  SEARCH: '/search',
  ABOUT: '/about',
  CONTACT: '/contact',
  PRIVACY_POLICY: '/privacy-policy',
  TERMS_AND_CONDITIONS: '/terms-and-conditions',
  NOT_FOUND: '/not-found',

  // Auth
  LOGIN: '/login',
  REGISTER: '/register',
  FORGOT_PASSWORD: '/forgot-password',
  RESET_PASSWORD: '/reset-password',
  VERIFY_EMAIL: '/verify-email',
  VERIFY_OTP: '/verify-otp',
  ACCOUNT_CREATED: '/account-created',
  SESSION_EXPIRED: '/session-expired',
  FORBIDDEN: '/403',

  // Customer
  PROFILE: '/profile',
  PROFILE_EDIT: '/profile/edit',
  ORDERS: '/orders',
  ORDER_DETAILS: '/orders/:id',
  WISHLIST: '/wishlist',
  CART: '/cart',
  CHECKOUT: '/checkout',
  PAYMENT_SUCCESS: '/payment-success',
  PAYMENT_FAILED: '/payment-failed',

  // Admin
  ADMIN: '/admin',
  ADMIN_DASHBOARD: '/admin/dashboard',
  ADMIN_PRODUCTS: '/admin/products',
  ADMIN_PRODUCT_NEW: '/admin/products/new',
  ADMIN_PRODUCT_EDIT: '/admin/products/:id/edit',
  ADMIN_CATEGORIES: '/admin/categories',
  ADMIN_BRANDS: '/admin/brands',
  ADMIN_INVENTORY: '/admin/inventory',
  ADMIN_ORDERS: '/admin/orders',
  ADMIN_ORDER_DETAILS: '/admin/orders/:id',
  ADMIN_CUSTOMERS: '/admin/customers',
  ADMIN_REVIEWS: '/admin/reviews',
  ADMIN_COUPONS: '/admin/coupons',
  ADMIN_BANNERS: '/admin/banners',
  ADMIN_SETTINGS: '/admin/settings',
  ADMIN_REPORTS: '/admin/reports',
  ADMIN_USERS: '/admin/users',
  ADMIN_ROLES: '/admin/roles',
  ADMIN_PERMISSIONS: '/admin/permissions',
  ADMIN_BILLING: '/admin/billing',
  ADMIN_BILLING_POS: '/admin/billing/pos',
  ADMIN_BILLING_QUICK: '/admin/billing/quick',
  ADMIN_BILLING_HISTORY: '/admin/billing/history',
  ADMIN_BILLING_RETURNS: '/admin/billing/returns',
} as const

export function adminProductEditPath(id: string): string {
  return `/admin/products/${id}/edit`
}

export function adminOrderDetailsPath(id: string): string {
  return `/admin/orders/${id}`
}

export type AppRoute = (typeof ROUTES)[keyof typeof ROUTES]

export const APPLICATION_NAME = APP_NAME

export function productDetailsPath(slug: string): string {
  return `/product/${slug}`
}

export function categoryPath(slug: string): string {
  return `/category/${slug}`
}

export function brandPath(slug: string): string {
  return `/brand/${slug}`
}

export function orderDetailsPath(id: string): string {
  return `/orders/${id}`
}
