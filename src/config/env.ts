export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL ?? 'http://127.0.0.1:8000/api/v1',
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID ?? '',
  appName: import.meta.env.VITE_APP_NAME ?? 'BeautyStore',
  appEnv: import.meta.env.VITE_ENV ?? import.meta.env.VITE_APP_ENV ?? 'development',
  isDev: import.meta.env.DEV,
  isProd: import.meta.env.PROD,
} as const
