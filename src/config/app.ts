import { APP_NAME, APP_VERSION, DEFAULT_PAGE_SIZE } from '@/constants'
import { env } from './env'

export const appConfig = {
  name: env.appName || APP_NAME,
  version: APP_VERSION,
  apiBaseUrl: env.apiBaseUrl,
  razorpayKeyId: env.razorpayKeyId,
  appEnv: env.appEnv,
  defaultPageSize: DEFAULT_PAGE_SIZE,
  requestTimeoutMs: 15000,
} as const
