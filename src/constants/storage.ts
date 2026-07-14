export const STORAGE_KEYS = {
  ACCESS_TOKEN: 'beautystore_access_token',
  REFRESH_TOKEN: 'beautystore_refresh_token',
  THEME: 'beautystore_theme',
  CART: 'beautystore_cart',
  WISHLIST: 'beautystore_wishlist',
  USER: 'beautystore_user',
  AUTH_SESSION: 'beautystore_auth_session',
  REMEMBER_ME: 'beautystore_remember_me',
  LOCALE: 'beautystore_locale',
  RECENTLY_VIEWED: 'beautystore_recently_viewed',
  PENDING_EMAIL: 'beautystore_pending_email',
} as const

export type StorageKey = (typeof STORAGE_KEYS)[keyof typeof STORAGE_KEYS]
