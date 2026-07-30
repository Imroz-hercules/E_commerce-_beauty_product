import { APP_NAME, APP_VERSION, DEFAULT_PAGE_SIZE } from '@/constants'
import { env } from './env'

export const appConfig = {
  name: env.appName || APP_NAME,
  version: APP_VERSION,
  apiBaseUrl: env.apiBaseUrl,
  razorpayKeyId: env.razorpayKeyId,
  appEnv: env.appEnv,
  /** Catalog showcase: hide cart, wishlist, and checkout until re-enabled. */
  showcaseMode: env.showcaseMode,
  /** Inverse of showcaseMode — true when commerce UI should show. */
  commerceEnabled: !env.showcaseMode,
  defaultPageSize: DEFAULT_PAGE_SIZE,
  requestTimeoutMs: 15000,
} as const
