function parseBool(value: unknown, fallback = false): boolean {
  if (typeof value !== 'string') return fallback
  const normalized = value.trim().toLowerCase()
  if (['1', 'true', 'yes', 'on'].includes(normalized)) return true
  if (['0', 'false', 'no', 'off'].includes(normalized)) return false
  return fallback
}

export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1',
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID ?? '',
  appName: import.meta.env.VITE_APP_NAME ?? 'BeautyStore',
  appEnv: import.meta.env.VITE_ENV ?? import.meta.env.VITE_APP_ENV ?? 'development',
  /** When true, hide cart/wishlist/checkout UI — catalog showcase only. */
  showcaseMode: parseBool(import.meta.env.VITE_SHOWCASE_MODE, true),
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const
